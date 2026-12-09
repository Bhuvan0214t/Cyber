param(
  [int]$Port = 3000
)

$Root = $PSScriptRoot
$PublicDir = Join-Path $Root "public"

# Load .env if present (without exposing key to client)
$EnvPath = Join-Path $Root ".env"
$GeminiApiKey = $env:GEMINI_API_KEY
$GeminiModel = if ($env:GEMINI_MODEL) { $env:GEMINI_MODEL } else { "gemini-2.5-flash" }

if (Test-Path $EnvPath) {
  Get-Content $EnvPath | ForEach-Object {
    $line = $_.Trim()
    if ($line -and -not $line.StartsWith("#") -and $line.Contains("=")) {
      $parts = $line.Split("=", 2)
      $k = $parts[0].Trim()
      $v = $parts[1].Trim().Trim('"').Trim("'")
      if ($k -eq "GEMINI_API_KEY" -and $v) { $GeminiApiKey = $v }
      if ($k -eq "GEMINI_MODEL" -and $v) { $GeminiModel = $v }
    }
  }
}

function Test-HasGeminiKey {
  return (-not [string]::IsNullOrWhiteSpace($GeminiApiKey)) -and ($GeminiApiKey -ne "your_gemini_api_key_here")
}

function Send-JsonResponse($Response, $Object, [int]$StatusCode = 200) {
  $Response.StatusCode = $StatusCode
  $Response.ContentType = "application/json; charset=utf-8"
  $json = $Object | ConvertTo-Json -Depth 12 -Compress
  $bytes = [System.Text.Encoding]::UTF8.GetBytes($json)
  $Response.ContentLength64 = $bytes.Length
  $Response.OutputStream.Write($bytes, 0, $bytes.Length)
  $Response.Close()
}

function Read-JsonBody($Request) {
  $reader = New-Object System.IO.StreamReader($Request.InputStream, [System.Text.Encoding]::UTF8)
  $raw = $reader.ReadToEnd()
  $reader.Close()
  if ([string]::IsNullOrWhiteSpace($raw)) { return @{} }
  return $raw | ConvertFrom-Json
}

function Invoke-GeminiRest($PromptText, $SystemText, [bool]$ExpectJson = $false) {
  [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
  $uri = "https://generativelanguage.googleapis.com/v1beta/models/$([uri]::EscapeDataString($GeminiModel)):generateContent"
  $genConfig = @{ temperature = if ($ExpectJson) { 0.35 } else { 0.65 } }
  if ($ExpectJson) { $genConfig["responseMimeType"] = "application/json" }

  $payload = @{
    contents = @(@{ role = "user"; parts = @(@{ text = $PromptText }) })
    generationConfig = $genConfig
  }
  if ($SystemText) {
    $payload["system_instruction"] = @{ parts = @(@{ text = $SystemText }) }
  }

  $jsonPayload = $payload | ConvertTo-Json -Depth 10 -Compress
  $headers = @{ "x-goog-api-key" = $GeminiApiKey }
  $resp = Invoke-RestMethod -Uri $uri -Method Post -Headers $headers -ContentType "application/json; charset=utf-8" -Body ([System.Text.Encoding]::UTF8.GetBytes($jsonPayload))
  $parts = $resp.candidates[0].content.parts | ForEach-Object { $_.text }
  return ($parts -join "`n").Trim()
}

$Prefix = "http://localhost:$Port/"
$Listener = New-Object System.Net.HttpListener
$Listener.Prefixes.Add($Prefix)
$Listener.Start()

$aiLabel = if (Test-HasGeminiKey) { "Live Gemini API ($GeminiModel)" } else { "Demo Mode (no GEMINI_API_KEY)" }
Write-Host "LearnMate AI local server listening at $Prefix [$aiLabel] (Ctrl+C to stop)"

$MimeTypes = @{
  ".html" = "text/html; charset=utf-8"
  ".css"  = "text/css; charset=utf-8"
  ".js"   = "application/javascript; charset=utf-8"
  ".svg"  = "image/svg+xml"
  ".json" = "application/json; charset=utf-8"
  ".png"  = "image/png"
  ".jpg"  = "image/jpeg"
}

try {
  while ($Listener.IsListening) {
    $Context = $Listener.GetContext()
    $Req = $Context.Request
    $Res = $Context.Response
    $Path = $Req.Url.AbsolutePath

    if ($Path -eq "/api/status" -and $Req.HttpMethod -eq "GET") {
      $hasKey = Test-HasGeminiKey
      Send-JsonResponse $Res @{
        ok = $true
        app = "LearnMate AI"
        backend = "powershell-http"
        aiMode = if ($hasKey) { "ai" } else { "demo" }
        model = if ($hasKey) { $GeminiModel } else { "LearnMate Demo Engine" }
        message = if ($hasKey) { "Connected to Gemini API via server environment variable." } else { "GEMINI_API_KEY not configured. Running in Demo Mode with realistic sample AI responses." }
      }
      continue
    }

    if ($Path.StartsWith("/api/") -and $Req.HttpMethod -eq "POST") {
      try {
        $body = Read-JsonBody $Req
        if (-not (Test-HasGeminiKey)) {
          Send-JsonResponse $Res @{ mode = "demo"; fallbackRequired = $true }
          continue
        }

        if ($Path -eq "/api/tutor") {
          if ([string]::IsNullOrWhiteSpace($body.question)) {
            Send-JsonResponse $Res @{ error = "Please enter a question or prompt." } 400
            continue
          }
          $sys = "You are LearnMate AI, a warm college tutor. Explain in simple language, include a real-world analogy, and give numbered step-by-step explanations tailored to $($body.level) level."
          $prompt = "Subject: $($body.subject)`nTopic: $($body.topic)`nLevel: $($body.level)`nQuestion: $($body.question)"
          $reply = Invoke-GeminiRest $prompt $sys $false
          Send-JsonResponse $Res @{ mode = "ai"; provider = "Gemini API"; model = $GeminiModel; reply = $reply }
          continue
        }

        if ($Path -eq "/api/materials/analyze") {
          $sys = 'Analyze ONLY the provided text. Never invent page numbers. Return JSON: {"summary":string,"importantPoints":string[],"definitions":[{"term":string,"definition":string}]}.'
          $content = [string]$body.content
          if ($content.Length -gt 24000) { $content = $content.Substring(0, 24000) }
          $raw = Invoke-GeminiRest "Title: $($body.title)`n`n$content" $sys $true
          $parsed = $raw | ConvertFrom-Json
          Send-JsonResponse $Res @{ mode = "ai"; provider = "Gemini API"; model = $GeminiModel; summary = $parsed.summary; importantPoints = $parsed.importantPoints; definitions = $parsed.definitions }
          continue
        }

        if ($Path -eq "/api/materials/ask") {
          $sys = 'Check if the uploaded text answers the question. Never invent page numbers. Return JSON: {"sourceType":"document"|"general","answer":string,"evidence":string[]}.'
          $content = [string]$body.content
          if ($content.Length -gt 24000) { $content = $content.Substring(0, 24000) }
          $raw = Invoke-GeminiRest "Title: $($body.title)`n`nText:`n$content`n`nQuestion: $($body.question)" $sys $true
          $parsed = $raw | ConvertFrom-Json
          Send-JsonResponse $Res @{ mode = "ai"; provider = "Gemini API"; model = $GeminiModel; sourceType = $parsed.sourceType; answer = $parsed.answer; evidence = $parsed.evidence }
          continue
        }

        if ($Path -eq "/api/quiz/generate") {
          $count = if ([int]$body.count -eq 10) { 10 } else { 5 }
          $sys = 'Return valid JSON with key "questions": array of {"question":string,"options":[string,string,string,string],"correctIndex":number,"explanation":string}.'
          $raw = Invoke-GeminiRest "Generate $count $($body.difficulty) MCQ questions for Subject: $($body.subject), Topic: $($body.topic)." $sys $true
          $parsed = $raw | ConvertFrom-Json
          Send-JsonResponse $Res @{ mode = "ai"; provider = "Gemini API"; model = $GeminiModel; questions = $parsed.questions }
          continue
        }

        Send-JsonResponse $Res @{ error = "Unknown API endpoint." } 404
      } catch {
        Send-JsonResponse $Res @{ error = $_.Exception.Message; mode = "demo"; fallbackRequired = $true } 502
      }
      continue
    }

    $RelPath = $Path.TrimStart('/')
    if ([string]::IsNullOrEmpty($RelPath)) { $RelPath = "index.html" }

    $SafePath = [System.IO.Path]::GetFullPath((Join-Path $PublicDir $RelPath))
    if (-not $SafePath.StartsWith($PublicDir, [System.StringComparison]::OrdinalIgnoreCase) -or -not (Test-Path $SafePath -PathType Leaf)) {
      $SafePath = Join-Path $PublicDir "index.html"
    }

    $Ext = [System.IO.Path]::GetExtension($SafePath).ToLowerInvariant()
    $Res.ContentType = if ($MimeTypes.ContainsKey($Ext)) { $MimeTypes[$Ext] } else { "application/octet-stream" }
    $Bytes = [System.IO.File]::ReadAllBytes($SafePath)
    $Res.ContentLength64 = $Bytes.Length
    $Res.OutputStream.Write($Bytes, 0, $Bytes.Length)
    $Res.Close()
  }
} finally {
  $Listener.Stop()
}
