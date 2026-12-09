(function () {
  window.LearnMate = window.LearnMate || {};
  var h = React.createElement;

  function MyMaterials(props) {
    var state = props.state;
    var onAddMaterial = props.onAddMaterial;
    var onUpdateMaterial = props.onUpdateMaterial;
    var onDeleteMaterial = props.onDeleteMaterial;
    var onRecordStudy = props.onRecordStudy;

    var Icons = window.LearnMate.Icons;
    var api = window.LearnMate.api;
    var extractor = window.LearnMate.pdfExtractor;

    var _selectedId = React.useState(state.materials[0] ? state.materials[0].id : null);
    var selectedId = _selectedId[0], setSelectedId = _selectedId[1];

    var _uploadSubj = React.useState((state.subjects[0] && state.subjects[0].name) || 'C Programming');
    var uploadSubj = _uploadSubj[0], setUploadSubj = _uploadSubj[1];

    var _uploading = React.useState(false);
    var uploading = _uploading[0], setUploading = _uploading[1];

    var _analyzing = React.useState(false);
    var analyzing = _analyzing[0], setAnalyzing = _analyzing[1];

    var _asking = React.useState(false);
    var asking = _asking[0], setAsking = _asking[1];

    var _question = React.useState('');
    var question = _question[0], setQuestion = _question[1];

    var _error = React.useState('');
    var error = _error[0], setError = _error[1];

    var _statusMsg = React.useState('');
    var statusMsg = _statusMsg[0], setStatusMsg = _statusMsg[1];

    var fileInputRef = React.useRef(null);

    var selectedDoc = state.materials.find(function (m) { return m.id === selectedId; }) || state.materials[0] || null;

    async function handleFiles(fileList) {
      var file = fileList && fileList[0];
      if (!file) return;
      setError('');
      setStatusMsg('');
      setUploading(true);

      try {
        var result = await extractor.extractFileText(file);
        var newDoc = {
          id: 'mat-' + Date.now(),
          fileName: file.name,
          fileType: result.fileType,
          fileSize: file.size,
          extractor: result.extractor,
          uploadedAt: new Date().toISOString().slice(0, 10),
          subject: uploadSubj,
          extractedText: result.text,
          analysis: null,
          qaHistory: []
        };
        onAddMaterial(newDoc);
        setSelectedId(newDoc.id);
        setStatusMsg('Extracted ' + result.text.length + ' characters from "' + file.name + '" via ' + result.extractor + '.');
        if (onRecordStudy) onRecordStudy(5);
      } catch (err) {
        setError(err.message || 'Failed to read file.');
      } finally {
        setUploading(false);
        if (fileInputRef.current) fileInputRef.current.value = '';
      }
    }

    async function handleAnalyze() {
      if (!selectedDoc) return;
      setError('');
      setAnalyzing(true);
      try {
        var res = await api.analyzeMaterial({
          title: selectedDoc.fileName,
          content: selectedDoc.extractedText
        });
        onUpdateMaterial(selectedDoc.id, { analysis: res });
        if (onRecordStudy) onRecordStudy(5);
      } catch (err) {
        setError(err.message || 'Could not analyze notes.');
      } finally {
        setAnalyzing(false);
      }
    }

    async function handleAskDoc(e) {
      e.preventDefault();
      if (!selectedDoc) return;
      var q = question.trim();
      if (!q) {
        setError('Please enter a question about your uploaded notes.');
        return;
      }
      setError('');
      setAsking(true);
      setQuestion('');

      try {
        var res = await api.askMaterial({
          title: selectedDoc.fileName,
          content: selectedDoc.extractedText,
          question: q
        });
        var entry = {
          id: 'qa-' + Date.now(),
          question: q,
          answer: res.answer,
          sourceType: res.sourceType,
          mode: res.mode,
          evidence: res.evidence || []
        };
        var nextQa = (selectedDoc.qaHistory || []).concat([entry]);
        onUpdateMaterial(selectedDoc.id, { qaHistory: nextQa });
        if (onRecordStudy) onRecordStudy(4);
      } catch (err) {
        setError(err.message || 'Failed to answer question.');
      } finally {
        setAsking(false);
      }
    }

    return h('div', { className: 'space-y-5 lm-fade-in' },
      // Upload Section
      h('section', { className: 'lm-card p-5' },
        h('div', { className: 'flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4' },
          h('div', null,
            h('h1', { className: 'text-xl font-bold text-white' }, 'My Materials'),
            h('p', { className: 'text-xs text-slate-400' }, 'Upload PDF or TXT notes, extract text, generate summaries & key concepts, and ask grounded Q&A')
          ),
          h('div', { className: 'flex flex-wrap items-center gap-2.5' },
            h('select', {
              id: 'material-subject-select',
              value: uploadSubj,
              onChange: function (e) { setUploadSubj(e.target.value); },
              className: 'lm-input px-3 py-2 text-xs font-medium'
            },
              state.subjects.map(function (s) {
                return h('option', { key: s.id, value: s.name }, s.name);
              })
            ),
            h('input', {
              ref: fileInputRef,
              id: 'material-file-input',
              type: 'file',
              accept: '.pdf,.txt,.md,application/pdf,text/plain',
              className: 'hidden',
              onChange: function (e) { handleFiles(e.target.files); }
            }),
            h('button', {
              type: 'button',
              disabled: uploading,
              onClick: function () { if (fileInputRef.current) fileInputRef.current.click(); },
              className: 'lm-gradient-btn px-4 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-2 cursor-pointer'
            }, h(Icons.Upload, { className: 'w-4 h-4' }), uploading ? 'Extracting Text...' : 'Upload PDF / TXT')
          )
        ),

        error ? h('div', { className: 'mt-3 px-3 py-2 rounded-xl bg-rose-500/15 border border-rose-500/30 text-xs text-rose-200 flex items-center gap-2' },
          h(Icons.AlertCircle, { className: 'w-4 h-4 shrink-0' }),
          error
        ) : null,

        statusMsg ? h('div', { className: 'mt-3 px-3 py-2 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-xs text-emerald-200 flex items-center gap-2' },
          h(Icons.CheckCircle, { className: 'w-4 h-4 shrink-0' }),
          statusMsg
        ) : null
      ),

      // Main 2-Column Layout
      h('section', { className: 'grid grid-cols-1 xl:grid-cols-12 gap-5' },
        // Uploaded Files List
        h('div', { className: 'lm-card p-4 xl:col-span-4 space-y-3' },
          h('div', { className: 'flex items-center justify-between' },
            h('h2', { className: 'text-sm font-bold text-white' }, 'Uploaded Notes (' + state.materials.length + ')'),
            h('span', { className: 'text-[11px] text-slate-400' }, 'PDF & TXT')
          ),
          state.materials.length === 0
            ? h('p', { className: 'text-xs text-slate-400 py-6 text-center' }, 'No notes uploaded yet. Upload a .PDF or .TXT file above.')
            : h('div', { className: 'space-y-2' },
                state.materials.map(function (doc) {
                  var isSel = selectedDoc && selectedDoc.id === doc.id;
                  return h('div', {
                    key: doc.id,
                    onClick: function () { setSelectedId(doc.id); setError(''); },
                    className: 'p-3 rounded-xl border transition-all cursor-pointer flex items-start justify-between gap-2 ' +
                      (isSel
                        ? 'bg-violet-600/20 border-violet-400/50'
                        : 'bg-slate-900/60 border-slate-800 hover:border-violet-500/30')
                  },
                    h('div', { className: 'min-w-0' },
                      h('div', { className: 'flex items-center gap-2' },
                        h('span', { className: 'px-1.5 py-0.5 rounded text-[10px] font-bold bg-indigo-500/20 text-indigo-200 border border-indigo-500/30' }, doc.fileType || 'TXT'),
                        h('p', { className: 'text-xs font-semibold text-white truncate' }, doc.fileName)
                      ),
                      h('p', { className: 'text-[11px] text-slate-400 mt-1 truncate' },
                        doc.subject + ' · ' + Math.max(1, Math.round((doc.fileSize || doc.extractedText.length) / 1024)) + ' KB'
                      )
                    ),
                    h('button', {
                      type: 'button',
                      'aria-label': 'Delete ' + doc.fileName,
                      onClick: function (e) {
                        e.stopPropagation();
                        onDeleteMaterial(doc.id);
                      },
                      className: 'p-1.5 rounded-lg text-slate-500 hover:text-rose-300 hover:bg-rose-500/10 transition-colors cursor-pointer'
                    }, h(Icons.Trash, { className: 'w-3.5 h-3.5' }))
                  );
                })
              )
        ),

        // Selected Document Inspector & Q&A
        h('div', { className: 'xl:col-span-8 space-y-5' },
          !selectedDoc
            ? h('div', { className: 'lm-card p-10 text-center text-sm text-slate-400' }, 'Select or upload a study document to inspect extracted text and generate summaries.')
            : h(React.Fragment, null,
                // Extracted Text + Summary Trigger
                h('div', { className: 'lm-card p-5 space-y-4' },
                  h('div', { className: 'flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3' },
                    h('div', { className: 'min-w-0' },
                      h('h2', { className: 'text-base font-bold text-white truncate' }, selectedDoc.fileName),
                      h('p', { className: 'text-xs text-slate-400' },
                        selectedDoc.subject + ' · ' + selectedDoc.extractedText.length + ' characters extracted · Uploaded ' + selectedDoc.uploadedAt
                      )
                    ),
                    h('button', {
                      type: 'button',
                      disabled: analyzing,
                      onClick: handleAnalyze,
                      className: 'lm-gradient-btn px-4 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-2 shrink-0 cursor-pointer'
                    }, h(Icons.Sparkles, { className: 'w-4 h-4' }), analyzing ? 'Analyzing Notes...' : (selectedDoc.analysis ? 'Regenerate Summary' : 'Summarize & Extract Key Concepts'))
                  ),

                  h('div', null,
                    h('div', { className: 'text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1.5' }, 'Extracted Text Preview'),
                    h('pre', { className: 'p-3.5 rounded-xl bg-slate-950/80 border border-slate-800 text-xs text-slate-300 whitespace-pre-wrap max-h-44 overflow-y-auto leading-relaxed' },
                      selectedDoc.extractedText
                    )
                  ),

                  selectedDoc.analysis ? h('div', { className: 'space-y-4 pt-3 border-t border-slate-800/80 lm-fade-in' },
                    h('div', { className: 'flex items-center justify-between gap-2' },
                      h('h3', { className: 'text-sm font-bold text-violet-200' }, 'AI Study Summary & Key Concepts'),
                      h('span', {
                        className: 'px-2 py-0.5 rounded-full text-[10px] font-semibold border ' +
                          (selectedDoc.analysis.mode === 'ai'
                            ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                            : 'bg-amber-500/15 text-amber-300 border-amber-500/30')
                      }, selectedDoc.analysis.mode === 'ai' ? 'Live Gemini AI' : 'Demo Mode')
                    ),
                    h('p', { className: 'text-sm text-slate-200 leading-relaxed bg-slate-900/60 p-3.5 rounded-xl border border-slate-800' },
                      selectedDoc.analysis.summary
                    ),
                    h('div', { className: 'grid grid-cols-1 md:grid-cols-2 gap-4' },
                      h('div', { className: 'p-3.5 rounded-xl bg-slate-900/50 border border-slate-800' },
                        h('h4', { className: 'text-xs font-bold uppercase tracking-wider text-violet-300 mb-2' }, 'Important Points'),
                        h('ul', { className: 'space-y-1.5 text-xs text-slate-300 list-disc pl-4' },
                          (selectedDoc.analysis.importantPoints || []).map(function (pt, idx) {
                            return h('li', { key: idx }, pt);
                          })
                        )
                      ),
                      h('div', { className: 'p-3.5 rounded-xl bg-slate-900/50 border border-slate-800' },
                        h('h4', { className: 'text-xs font-bold uppercase tracking-wider text-sky-300 mb-2' }, 'Definitions & Key Concepts'),
                        (selectedDoc.analysis.definitions || []).length === 0
                          ? h('p', { className: 'text-xs text-slate-400' }, 'No explicit term definitions detected in this excerpt.')
                          : h('div', { className: 'space-y-2' },
                              selectedDoc.analysis.definitions.map(function (def, idx) {
                                return h('div', { key: idx, className: 'text-xs' },
                                  h('span', { className: 'font-semibold text-white' }, def.term + ': '),
                                  h('span', { className: 'text-slate-300' }, def.definition)
                                );
                              })
                            )
                      )
                    )
                  ) : null
                ),

                // Ask Questions About Uploaded Notes
                h('div', { className: 'lm-card p-5 space-y-4' },
                  h('div', { className: 'flex items-center justify-between gap-2' },
                    h('div', null,
                      h('h3', { className: 'text-sm font-bold text-white' }, 'Ask Questions About "' + selectedDoc.fileName + '"'),
                      h('p', { className: 'text-xs text-slate-400' }, 'Answers clearly indicate whether they are grounded in your notes or general AI knowledge (no fabricated page numbers).')
                    )
                  ),

                  (selectedDoc.qaHistory || []).length > 0 ? h('div', { className: 'space-y-3 max-h-72 overflow-y-auto pr-1' },
                    selectedDoc.qaHistory.map(function (item) {
                      var isDoc = item.sourceType === 'document';
                      return h('div', { key: item.id, className: 'p-3.5 rounded-xl bg-slate-900/75 border border-slate-800 space-y-2' },
                        h('div', { className: 'flex flex-wrap items-center justify-between gap-2' },
                          h('p', { className: 'text-xs font-bold text-white' }, 'Q: ' + item.question),
                          h('div', { className: 'flex items-center gap-1.5' },
                            h('span', {
                              className: 'px-2 py-0.5 rounded-full text-[10px] font-semibold border ' +
                                (isDoc
                                  ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                                  : 'bg-sky-500/15 text-sky-300 border-sky-500/30')
                            }, isDoc ? 'Grounded in Uploaded Notes' : 'General AI Explanation (Not in Notes)'),
                            h('span', {
                              className: 'px-2 py-0.5 rounded-full text-[10px] font-semibold border ' +
                                (item.mode === 'ai'
                                  ? 'bg-violet-500/15 text-violet-300 border-violet-500/30'
                                  : 'bg-amber-500/15 text-amber-300 border-amber-500/30')
                            }, item.mode === 'ai' ? 'Gemini AI' : 'Demo')
                          )
                        ),
                        h('p', { className: 'text-xs text-slate-200 leading-relaxed' }, item.answer),
                        isDoc && item.evidence && item.evidence.length > 0 ? h('div', { className: 'p-2.5 rounded-lg bg-slate-950/70 border border-slate-800/80 text-[11px] text-slate-400' },
                          h('span', { className: 'font-semibold text-emerald-300' }, 'Matched excerpt from notes: '),
                          '"' + item.evidence[0] + '"'
                        ) : null
                      );
                    })
                  ) : null,

                  h('form', { onSubmit: handleAskDoc, className: 'flex gap-2.5' },
                    h('input', {
                      id: 'material-qa-input',
                      type: 'text',
                      value: question,
                      onChange: function (e) { setQuestion(e.target.value); },
                      placeholder: 'Ask a question about these notes (e.g., What is array decay?)',
                      disabled: asking,
                      className: 'lm-input flex-1 px-3.5 py-2.5 text-sm'
                    }),
                    h('button', {
                      type: 'submit',
                      disabled: asking,
                      className: 'lm-gradient-btn px-4 py-2.5 rounded-xl text-xs font-semibold inline-flex items-center gap-2 cursor-pointer'
                    }, h(Icons.Send, { className: 'w-4 h-4' }), asking ? 'Checking...' : 'Ask Notes')
                  )
                )
              )
        )
      )
    );
  }

  window.LearnMate.MyMaterials = MyMaterials;
})();
