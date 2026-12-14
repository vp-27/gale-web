/**
 * AIChatCard Component
 * Chat-style question interface for the AI Zone (Zone 3).
 *
 * Instead of a traditional card layout, questions appear as messages
 * from an AI chatbot. The user responds via text input, quick-reply
 * MCQ pills, or interactive widgets embedded in chat bubbles.
 *
 * The chat thread persists across multiple questions within a zone
 * session, creating a growing conversation.
 */

export class AIChatCard {
  constructor({ onAnswer, onNext, onAnswerOverride }) {
    this.onAnswer = onAnswer;
    this.onNext = onNext;
    this.onAnswerOverride = onAnswerOverride;
    this.el = null;
    this.chatThread = null;
    this.inputArea = null;
    this.currentChallenge = null;
    this.answered = false;
    this.startTime = 0;
    this.messageCount = 0;

    this.selectedIndex = null;
    this.userAnswer = null;

    // Sorter state (for ordering questions)
    this.shuffledItems = null;
    this.sortingSlotsState = null;

    // Cloze state
    this.selectedTokenIndex = null;

    // Track follow-up state
    this.followUpActive = false;
    this.followUpAnswered = false;
  }

  render() {
    this.el = document.createElement('div');
    this.el.className = 'ai-chat-container';
    this.el.innerHTML = `
      <div class="ai-chat-thread" id="chatThread"></div>
      <div class="ai-chat-input-area" id="chatInputArea">
        <div class="ai-chat-input-bar" id="chatInputBar">
          <textarea
            class="ai-chat-input"
            id="chatInput"
            placeholder="Type your answer..."
            rows="1"
          ></textarea>
          <button class="ai-chat-send-btn" id="chatSendBtn" disabled>
            <svg viewBox="0 0 24 24" fill="currentColor" width="20" height="20">
              <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/>
            </svg>
          </button>
        </div>
      </div>
    `;

    this.chatThread = this.el.querySelector('#chatThread');
    this.inputArea = this.el.querySelector('#chatInputArea');

    // Auto-resize textarea
    const input = this.el.querySelector('#chatInput');
    input.addEventListener('input', () => {
      input.style.height = 'auto';
      input.style.height = Math.min(input.scrollHeight, 120) + 'px';
      const sendBtn = this.el.querySelector('#chatSendBtn');
      sendBtn.disabled = !input.value.trim();
    });

    // Handle Enter to send (Shift+Enter for newline)
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        if (input.value.trim()) {
          this._handleTextSubmit(input.value.trim());
        }
      }
    });

    // Send button click
    this.el.querySelector('#chatSendBtn').addEventListener('click', () => {
      if (input.value.trim()) {
        this._handleTextSubmit(input.value.trim());
      }
    });

    // Show welcome message
    this._addWelcomeMessage();

    return this.el;
  }

  // === Public API ===

  /**
   * Add a new question to the chat thread.
   * Called by FreeplayScreen for each question in the AI zone.
   */
  showQuestion(challenge) {
    this.currentChallenge = challenge;
    this.answered = false;
    this.startTime = performance.now();
    this.followUpActive = false;
    this.followUpAnswered = false;
    this.selectedTokenIndex = null;
    this.shuffledItems = null;
    this.sortingSlotsState = null;
    this.selectedIndex = null;
    this.userAnswer = null;

    // Reset input area
    this._resetInputArea();

    // Ordering state setup
    if (challenge.type === 'ordering') {
      const items = challenge.options.map((opt, idx) => ({ text: opt, originalIndex: idx }));
      for (let i = items.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [items[i], items[j]] = [items[j], items[i]];
      }
      this.shuffledItems = items;
      this.sortingSlotsState = Array(challenge.options.length).fill(null);
    }

    // Show typing indicator, then the question
    this._showTypingThenMessage(challenge);
  }

  // === Message Rendering ===

  _typeHTML(targetElement, htmlContent, speedMs = 10, onComplete) {
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = htmlContent;

    const queue = Array.from(tempDiv.childNodes);
    let skipTyping = false;

    const skipHandler = () => {
      skipTyping = true;
    };

    if (this.chatThread) {
      this.chatThread.addEventListener('click', skipHandler, { once: true });
    }

    const cleanUpListener = () => {
      if (this.chatThread) {
        this.chatThread.removeEventListener('click', skipHandler);
      }
    };

    const typeNextNode = (parent, nodes, index, done) => {
      if (index >= nodes.length) {
        done();
        return;
      }
      const node = nodes[index];
      if (node.nodeType === Node.TEXT_NODE) {
        const text = node.nodeValue;
        const textNode = document.createTextNode('');
        parent.appendChild(textNode);
        
        let charIdx = 0;
        const typeChar = () => {
          if (skipTyping) {
            textNode.nodeValue += text.substring(charIdx);
            typeNextNode(parent, nodes, index + 1, done);
            return;
          }
          if (charIdx < text.length) {
            textNode.nodeValue += text[charIdx];
            charIdx++;
            this._scrollToBottom();
            setTimeout(typeChar, speedMs);
          } else {
            typeNextNode(parent, nodes, index + 1, done);
          }
        };
        typeChar();
      } else if (node.nodeType === Node.ELEMENT_NODE) {
        const clone = node.cloneNode(false);
        parent.appendChild(clone);
        this._scrollToBottom();
        
        const childNodes = Array.from(node.childNodes);
        typeNextNode(clone, childNodes, 0, () => {
          typeNextNode(parent, nodes, index + 1, done);
        });
      } else {
        typeNextNode(parent, nodes, index + 1, done);
      }
    };

    typeNextNode(targetElement, queue, 0, () => {
      cleanUpListener();
      if (onComplete) onComplete();
    });
  }

  _addWelcomeMessage() {
    const msg = this._createAIMessage();
    this.chatThread.appendChild(msg);
    const html = `
      <p style="margin-bottom: 8px;">Hey! I'm your AI interviewer for this zone. 🧠</p>
      <p style="font-size: var(--text-sm); color: var(--text-secondary);">I'll ask you questions about ML, neural networks, and AI systems. Answer in the chat — tap an option or type your response below.</p>
    `;
    this._typeHTML(msg.querySelector('.ai-msg__text'), html, 8);
  }

  _showTypingThenMessage(challenge) {
    // Add typing indicator
    const typingEl = this._createTypingIndicator();
    this.chatThread.appendChild(typingEl);
    this._scrollToBottom();

    // After a delay, replace with actual message
    const delay = 600 + Math.random() * 800;
    setTimeout(() => {
      if (!this.chatThread) return;
      typingEl.remove();

      const type = this._getEffectiveType(challenge);
      const msg = this._createAIMessage();
      const textEl = msg.querySelector('.ai-msg__text');
      this.chatThread.appendChild(msg);

      const html = this._buildQuestionHTML(challenge, type);

      this._typeHTML(textEl, html, 8, () => {
        // Reset timing so reading time during typing animation doesn't penalize user
        this.startTime = performance.now();
        this._renderInteractiveForType(challenge, type);
        this.messageCount++;
        this._scrollToBottom();
      });
      this._scrollToBottom();
    }, delay);
  }

  _buildQuestionHTML(challenge, type) {
    // Badge row
    const typeMap = {
      'mcq': 'MCQ', 'classify': 'CLASSIFY', 'short_answer': 'WRITTEN',
      'bug_hunt': 'BUG HUNT', 'approach_review': 'REVIEW', 'cloze': 'CLOZE',
      'complexity': 'COMPLEXITY', 'ordering': 'STEP SORTER', 'predict_output': 'CODE TRACE'
    };
    const typeLabel = typeMap[type] || 'MCQ';

    let html = `<div class="ai-msg__badge-row"><span class="badge badge--type" style="font-size:10px;padding:2px 8px;">${typeLabel}</span></div>`;

    // Narrative
    let narrativeText = challenge.narrative;
    let codeSnippetText = challenge.code_snippet || '';
    if (typeof codeSnippetText === 'string') {
      codeSnippetText = codeSnippetText.replace(/^```[a-z]*\r?\n?/i, '').replace(/\r?\n?```$/i, '');
    }

    if (type === 'cloze') {
      if (narrativeText.includes('___')) {
        narrativeText = narrativeText.replace('___', '<span class="cloze-blank" id="clozeBlank-' + this.messageCount + '">___</span>');
      } else if (codeSnippetText.includes('___')) {
        codeSnippetText = codeSnippetText.replace('___', '<span class="cloze-blank" id="clozeBlank-' + this.messageCount + '">___</span>');
      }
    }

    html += `<div class="ai-msg__narrative">${type === 'cloze' ? narrativeText : this._renderMarkdown(narrativeText)}</div>`;

    // Code snippet
    if (type === 'bug_hunt' && codeSnippetText) {
      const lines = codeSnippetText.replace(/\\n/g, '\n').replace(/\\t/g, '\t').split('\n');
      html += `
        <div class="bug-hunt-snippet ai-msg__code" style="margin-top:8px;">
          ${lines.map((line, i) => `
            <div class="bug-hunt-line" data-line-idx="${i}" id="chat-bug-line-${this.messageCount}-${i}">
              <span class="bug-hunt-line-num">${i + 1}</span>
              <span class="bug-hunt-line-code">${this._escapeHTML(line) || '&nbsp;'}</span>
            </div>
          `).join('')}
        </div>
        <p class="ai-msg__hint">Tap the buggy line above.</p>
      `;
    } else if (codeSnippetText) {
      html += `
        <div class="ai-msg__code code-snippet-container">
          ${this._renderMarkdown('```\n' + codeSnippetText.replace(/\\n/g, '\n').replace(/\\t/g, '\t') + '\n```')}
        </div>
      `;
    }

    return html;
  }

  _renderInteractiveForType(challenge, type) {
    if (type === 'bug_hunt') {
      // Bug hunt lines are clickable within the message
      this._setupBugHuntListeners();
      this._hideTextInput();
    } else if (type === 'mcq' || type === 'classify' || type === 'approach_review') {
      this._renderMCQPills(challenge);
      this._hideTextInput();
    } else if (type === 'cloze') {
      this._renderClozePills(challenge);
      this._hideTextInput();
    } else if (type === 'complexity') {
      this._renderComplexityWidget(challenge);
      this._hideTextInput();
    } else if (type === 'ordering') {
      this._renderOrderingWidget(challenge);
      this._hideTextInput();
    } else if (type === 'short_answer' || type === 'predict_output') {
      // Text input is already visible
      this._showTextInput(type === 'predict_output'
        ? 'Enter the exact output...'
        : 'Type your answer...'
      );
    } else {
      // Fallback to MCQ if options exist
      if (challenge.options && challenge.options.length > 0) {
        this._renderMCQPills(challenge);
        this._hideTextInput();
      } else {
        this._showTextInput('Type your answer...');
      }
    }
  }

  // === MCQ Quick Reply Pills ===

  _renderMCQPills(challenge) {
    const labels = ['A', 'B', 'C', 'D'];
    const pillContainer = document.createElement('div');
    pillContainer.className = 'ai-chat-quick-replies';
    pillContainer.innerHTML = challenge.options.map((opt, i) => `
      <button class="ai-chat-pill" data-index="${i}" id="chat-pill-${this.messageCount}-${i}">
        <span class="ai-chat-pill__label">${labels[i]}</span>
        <span class="ai-chat-pill__text">${this._renderMarkdown(opt)}</span>
      </button>
    `).join('');

    this.chatThread.appendChild(pillContainer);

    pillContainer.querySelectorAll('.ai-chat-pill').forEach(btn => {
      btn.addEventListener('click', () => {
        if (this.answered) return;
        const idx = parseInt(btn.dataset.index);
        this._handleMCQSelect(idx, pillContainer);
      });
    });
  }

  _handleMCQSelect(selectedIdx, pillContainer) {
    this.answered = true;
    this.selectedIndex = selectedIdx;
    const challenge = this.currentChallenge;
    const correct = selectedIdx === challenge.correct_index;
    const labels = ['A', 'B', 'C', 'D'];
    const timeMs = Math.round(performance.now() - this.startTime);

    // Show user's choice as a user message
    this._addUserMessage(`${labels[selectedIdx]}: ${challenge.options[selectedIdx]}`);

    // Lock and highlight pills
    pillContainer.querySelectorAll('.ai-chat-pill').forEach((btn, i) => {
      btn.classList.add('ai-chat-pill--locked');
      if (i === challenge.correct_index) {
        btn.classList.add('ai-chat-pill--correct');
      } else if (i === selectedIdx && !correct) {
        btn.classList.add('ai-chat-pill--incorrect');
      }
    });

    if (navigator.vibrate) {
      try { navigator.vibrate(correct ? 40 : [100, 50, 100]); } catch (e) {}
    }
    if (correct) {
      this._spawnSuccessParticles(pillContainer);
    }

    this._showFeedbackAsMessage(correct, challenge, '', () => {
      this._finalizeAnswer(correct, selectedIdx, timeMs);
    });
  }

  // === Cloze Tokens ===

  _renderClozePills(challenge) {
    const container = document.createElement('div');
    container.className = 'ai-chat-quick-replies ai-chat-quick-replies--cloze';
    container.innerHTML = `
      <div class="ai-chat-cloze-tokens">
        ${challenge.options.map((opt, i) => `
          <button class="token-pill" data-index="${i}" id="chat-token-${this.messageCount}-${i}">
            ${opt}
          </button>
        `).join('')}
      </div>
      <button class="btn btn--primary btn--sm ai-chat-submit-widget" id="chatClozeSubmit-${this.messageCount}" disabled>
        Submit
      </button>
    `;

    this.chatThread.appendChild(container);

    const blankEl = this.chatThread.querySelector(`#clozeBlank-${this.messageCount}`) ||
                    this.chatThread.querySelector('[id^="clozeBlank-"]');
    const submitBtn = container.querySelector('[id^="chatClozeSubmit"]');
    const pills = container.querySelectorAll('.token-pill');

    pills.forEach(pill => {
      pill.addEventListener('click', () => {
        if (this.answered) return;
        const idx = parseInt(pill.dataset.index);
        pills.forEach(p => p.classList.remove('token-pill--selected'));
        pill.classList.add('token-pill--selected');
        this.selectedTokenIndex = idx;
        if (blankEl) {
          blankEl.textContent = challenge.options[idx];
          blankEl.classList.add('cloze-blank--filled');
        }
        submitBtn.disabled = false;
      });
    });

    submitBtn.addEventListener('click', () => {
      if (this.answered || this.selectedTokenIndex === null) return;
      this._handleClozeSubmit(container, pills, blankEl);
    });
  }

  _handleClozeSubmit(container, pills, blankEl) {
    this.answered = true;
    this.selectedIndex = this.selectedTokenIndex;
    const challenge = this.currentChallenge;
    const correct = this.selectedTokenIndex === challenge.correct_index;
    const timeMs = Math.round(performance.now() - this.startTime);

    this._addUserMessage(challenge.options[this.selectedTokenIndex]);

    pills.forEach((btn, i) => {
      btn.classList.add('token-pill--locked');
      if (i === challenge.correct_index) btn.classList.add('token-pill--correct');
      else if (i === this.selectedTokenIndex && !correct) btn.classList.add('token-pill--incorrect');
    });

    if (blankEl) {
      blankEl.textContent = challenge.options[challenge.correct_index];
      blankEl.className = `cloze-blank ${correct ? 'cloze-blank--correct' : 'cloze-blank--incorrect'}`;
    }

    const submitBtn = container.querySelector('[id^="chatClozeSubmit"]');
    if (submitBtn) submitBtn.style.display = 'none';

    if (navigator.vibrate) {
      try { navigator.vibrate(correct ? 40 : [100, 50, 100]); } catch (e) {}
    }

    this._showFeedbackAsMessage(correct, challenge, '', () => {
      this._finalizeAnswer(correct, this.selectedTokenIndex, timeMs);
    });
  }

  // === Complexity Slider ===

  _renderComplexityWidget(challenge) {
    const container = document.createElement('div');
    container.className = 'ai-chat-quick-replies ai-chat-widget-container';
    container.innerHTML = `
      <div class="complexity-slider-container" style="width:100%;padding:0 var(--space-2);">
        <div class="slider-value-display mb-3" id="chatSliderValue-${this.messageCount}">${challenge.options[0]}</div>
        <div class="slider-wrapper">
          <input type="range" class="complexity-slider" id="chatComplexityRange-${this.messageCount}"
            min="0" max="${challenge.options.length - 1}" value="0" step="1">
          <div class="slider-ticks">
            ${challenge.options.map((opt, i) => `
              <span class="slider-tick-label ${i === 0 ? 'slider-tick-label--active' : ''}" data-index="${i}">${opt}</span>
            `).join('')}
          </div>
        </div>
        <button class="btn btn--primary btn--sm ai-chat-submit-widget mt-3" id="chatComplexitySubmit-${this.messageCount}" style="width:100%;">
          Submit
        </button>
      </div>
    `;

    this.chatThread.appendChild(container);

    const range = container.querySelector('[id^="chatComplexityRange"]');
    const valueDisplay = container.querySelector('[id^="chatSliderValue"]');
    const ticks = container.querySelectorAll('.slider-tick-label');
    const submitBtn = container.querySelector('[id^="chatComplexitySubmit"]');

    range.addEventListener('input', (e) => {
      const val = parseInt(e.target.value);
      valueDisplay.textContent = challenge.options[val];
      ticks.forEach((tick, idx) => {
        tick.classList.toggle('slider-tick-label--active', idx === val);
      });
    });

    ticks.forEach(tick => {
      tick.addEventListener('click', () => {
        if (this.answered) return;
        const val = parseInt(tick.dataset.index);
        range.value = val;
        valueDisplay.textContent = challenge.options[val];
        ticks.forEach((t, idx) => t.classList.toggle('slider-tick-label--active', idx === val));
      });
    });

    submitBtn.addEventListener('click', () => {
      if (this.answered) return;
      const val = parseInt(range.value);
      this._handleComplexitySubmit(val, container, range, valueDisplay, ticks);
    });
  }

  _handleComplexitySubmit(val, container, range, valueDisplay, ticks) {
    this.answered = true;
    this.selectedIndex = val;
    const challenge = this.currentChallenge;
    const correct = val === challenge.correct_index;
    const timeMs = Math.round(performance.now() - this.startTime);

    this._addUserMessage(challenge.options[val]);

    range.disabled = true;
    range.className = `complexity-slider ${correct ? 'complexity-slider--correct' : 'complexity-slider--incorrect'}`;

    if (!correct) {
      valueDisplay.innerHTML = `<span style="text-decoration:line-through;opacity:0.6;margin-right:12px;">${challenge.options[val]}</span><span>${challenge.options[challenge.correct_index]}</span>`;
    }
    valueDisplay.className = `slider-value-display ${correct ? 'slider-value-display--correct' : 'slider-value-display--incorrect'}`;

    ticks.forEach((tick, i) => {
      if (i === challenge.correct_index) {
        tick.style.color = 'var(--correct)';
        tick.style.fontWeight = 'var(--weight-bold)';
      } else if (i === val && !correct) {
        tick.style.color = 'var(--incorrect)';
      }
    });

    const submitBtn = container.querySelector('[id^="chatComplexitySubmit"]');
    if (submitBtn) submitBtn.style.display = 'none';

    if (navigator.vibrate) {
      try { navigator.vibrate(correct ? 40 : [100, 50, 100]); } catch (e) {}
    }

    this._showFeedbackAsMessage(correct, challenge, '', () => {
      this._finalizeAnswer(correct, val, timeMs);
    });
  }

  // === Ordering Widget ===

  _renderOrderingWidget(challenge) {
    const container = document.createElement('div');
    container.className = 'ai-chat-quick-replies ai-chat-widget-container';
    container.innerHTML = `
      <div class="sorting-slots" style="width:100%;">
        ${challenge.options.map((_, i) => `
          <div class="sorting-slot" data-index="${i}" id="chat-slot-${this.messageCount}-${i}">
            <div class="slot-badge">${i + 1}</div>
            <div class="slot-content text-dim">Tap an item below...</div>
          </div>
        `).join('')}
      </div>
      <div class="sorting-pool-label text-dim mb-2" style="font-size:var(--text-xs);margin-top:8px;">Available steps (tap to place):</div>
      <div class="sorting-pool" style="width:100%;">
        ${this.shuffledItems.map((item, i) => `
          <button class="sorting-item-btn" data-shuffled-index="${i}" id="chat-pool-${this.messageCount}-${i}">
            ${this._renderMarkdown(item.text)}
          </button>
        `).join('')}
      </div>
      <button class="btn btn--primary btn--sm ai-chat-submit-widget mt-3" id="chatOrderingSubmit-${this.messageCount}" disabled style="width:100%;">
        Submit Order
      </button>
    `;

    this.chatThread.appendChild(container);

    const slotEls = container.querySelectorAll('.sorting-slot');
    const poolBtns = container.querySelectorAll('.sorting-item-btn');
    const submitBtn = container.querySelector('[id^="chatOrderingSubmit"]');

    poolBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        if (this.answered) return;
        const shuffledIdx = parseInt(btn.dataset.shuffledIndex);
        const emptySlotIdx = this.sortingSlotsState.indexOf(null);
        if (emptySlotIdx === -1) return;

        this.sortingSlotsState[emptySlotIdx] = shuffledIdx;
        btn.classList.add('sorting-item-btn--placed');

        const slotEl = container.querySelector(`[data-index="${emptySlotIdx}"]`);
        if (slotEl) {
          slotEl.classList.add('sorting-slot--filled');
          const contentEl = slotEl.querySelector('.slot-content');
          if (contentEl) {
            contentEl.textContent = this.shuffledItems[shuffledIdx].text;
            contentEl.classList.remove('text-dim');
          }
        }

        if (this.sortingSlotsState.indexOf(null) === -1) submitBtn.disabled = false;
      });
    });

    slotEls.forEach(slotEl => {
      slotEl.addEventListener('click', () => {
        if (this.answered) return;
        const slotIdx = parseInt(slotEl.dataset.index);
        const shuffledIdx = this.sortingSlotsState[slotIdx];
        if (shuffledIdx === null) return;

        this.sortingSlotsState[slotIdx] = null;
        const btn = container.querySelector(`[data-shuffled-index="${shuffledIdx}"]`);
        if (btn) btn.classList.remove('sorting-item-btn--placed');

        slotEl.classList.remove('sorting-slot--filled');
        const contentEl = slotEl.querySelector('.slot-content');
        if (contentEl) {
          contentEl.textContent = 'Tap an item below...';
          contentEl.classList.add('text-dim');
        }
        submitBtn.disabled = true;
      });
    });

    submitBtn.addEventListener('click', () => {
      if (this.answered) return;
      this._handleOrderingSubmit(container, slotEls);
    });
  }

  _handleOrderingSubmit(container, slotEls) {
    this.answered = true;
    this.selectedIndex = -1;
    const challenge = this.currentChallenge;
    const correct = this.sortingSlotsState.every((shuffledIdx, slotIdx) =>
      this.shuffledItems[shuffledIdx].originalIndex === slotIdx
    );
    const timeMs = Math.round(performance.now() - this.startTime);

    const orderedText = this.sortingSlotsState.map(idx => this.shuffledItems[idx].text).join(' → ');
    this._addUserMessage(orderedText);

    slotEls.forEach((slotEl, i) => {
      slotEl.classList.add('sorting-slot--locked');
      const shuffledIdx = this.sortingSlotsState[i];
      const isItemCorrect = this.shuffledItems[shuffledIdx].originalIndex === i;
      if (isItemCorrect) {
        slotEl.classList.add('sorting-slot--correct');
      } else {
        slotEl.classList.add('sorting-slot--incorrect');
        const correctText = challenge.options[i];
        const contentEl = slotEl.querySelector('.slot-content');
        if (contentEl) {
          contentEl.innerHTML = `${contentEl.textContent} <div style="font-size:var(--text-xs);color:var(--correct);margin-top:4px;">→ ${this._renderMarkdown(correctText)}</div>`;
        }
      }
    });

    const submitBtn = container.querySelector('[id^="chatOrderingSubmit"]');
    if (submitBtn) submitBtn.style.display = 'none';

    if (navigator.vibrate) {
      try { navigator.vibrate(correct ? 40 : [100, 50, 100]); } catch (e) {}
    }

    this._showFeedbackAsMessage(correct, challenge, '', () => {
      this._finalizeAnswer(correct, -1, timeMs);
    });
  }

  // === Bug Hunt ===

  _setupBugHuntListeners() {
    const lineEls = this.chatThread.querySelectorAll(`[id^="chat-bug-line-${this.messageCount}"]`);
    // Use querySelectorAll on latest bug hunt lines
    if (lineEls.length === 0) {
      // Fallback: get last bug-hunt-snippet's lines
      const snippets = this.chatThread.querySelectorAll('.bug-hunt-snippet');
      const lastSnippet = snippets[snippets.length - 1];
      if (lastSnippet) {
        lastSnippet.querySelectorAll('.bug-hunt-line').forEach(lineEl => {
          lineEl.addEventListener('click', () => {
            if (this.answered) return;
            const idx = parseInt(lineEl.dataset.lineIdx);
            this._handleBugLineSelect(idx, lineEl);
          });
        });
      }
    } else {
      lineEls.forEach(lineEl => {
        lineEl.addEventListener('click', () => {
          if (this.answered) return;
          const idx = parseInt(lineEl.dataset.lineIdx);
          this._handleBugLineSelect(idx, lineEl);
        });
      });
    }
  }

  _handleBugLineSelect(lineIdx, lineEl) {
    this.answered = true;
    this.selectedIndex = lineIdx;
    const challenge = this.currentChallenge;
    const correct = lineIdx === challenge.correct_line_index;
    const timeMs = Math.round(performance.now() - this.startTime);

    this._addUserMessage(`Line ${lineIdx + 1}`);

    // Lock all lines
    const allLines = lineEl.closest('.bug-hunt-snippet').querySelectorAll('.bug-hunt-line');
    allLines.forEach((el, idx) => {
      el.classList.add('bug-hunt-line--locked');
      if (idx === challenge.correct_line_index) el.classList.add('bug-hunt-line--correct');
      else if (idx === lineIdx && !correct) el.classList.add('bug-hunt-line--incorrect');
    });

    if (navigator.vibrate) {
      try { navigator.vibrate(correct ? 40 : [100, 50, 100]); } catch (e) {}
    }

    this._showFeedbackAsMessage(correct, challenge, '', () => {
      this._finalizeAnswer(correct, lineIdx, timeMs);
    });
  }

  // === Text Submit (Short Answer / Predict Output) ===

  async _handleTextSubmit(answer) {
    if (this.answered) return;

    // Check if this is a follow-up submission
    if (this.followUpActive && !this.followUpAnswered) {
      this._handleFollowUpTextSubmit(answer);
      return;
    }

    this.answered = true;
    this.selectedIndex = -1;
    this.userAnswer = answer;
    const challenge = this.currentChallenge;
    const timeMs = Math.round(performance.now() - this.startTime);

    this._addUserMessage(answer);
    this._disableTextInput();

    // Show "thinking" typing indicator
    const typingEl = this._createTypingIndicator();
    this.chatThread.appendChild(typingEl);
    this._scrollToBottom();

    let correct = false;
    let feedback = '';
    let evalFailed = false;

    try {
      const { evaluateShortAnswer } = await import('../services/ai.js');
      const result = await evaluateShortAnswer(challenge, answer);
      correct = result.correct;
      feedback = result.feedback;
      evalFailed = result.evalFailed;
    } catch (e) {
      feedback = `Expected: ${challenge.correct_answer || challenge.explanation}`;
      correct = true;
      evalFailed = true;
    }

    typingEl.remove();

    if (evalFailed) {
      this._showSelfEvalMessage(answer, challenge, timeMs);
    } else {
      if (navigator.vibrate) {
        try { navigator.vibrate(correct ? 40 : [100, 50, 100]); } catch (e) {}
      }
      this._showFeedbackAsMessage(correct, challenge, feedback, () => {
        this._finalizeAnswer(correct, -1, timeMs, answer);
      });
    }
  }

  _showSelfEvalMessage(userAnswer, challenge, timeMs) {
    const msg = this._createAIMessage();
    const textEl = msg.querySelector('.ai-msg__text');
    this.chatThread.appendChild(msg);
    const html = `
      <p style="margin-bottom:8px;">🤔 I couldn't auto-grade that. Compare your answer:</p>
      <div style="background:var(--bg-interactive);padding:var(--space-3);border-radius:var(--radius-md);margin:8px 0;">
        <p style="font-size:var(--text-xs);color:var(--text-tertiary);text-transform:uppercase;margin-bottom:4px;">Your Answer:</p>
        <p style="font-size:var(--text-sm);margin-bottom:12px;">${userAnswer}</p>
        <p style="font-size:var(--text-xs);color:var(--text-tertiary);text-transform:uppercase;margin-bottom:4px;">Expected:</p>
        <p style="font-size:var(--text-sm);">${this._renderMarkdown(challenge.correct_answer || challenge.explanation)}</p>
      </div>
      <p style="font-size:var(--text-sm);font-style:italic;color:var(--text-secondary);">Did you get the core concept right?</p>
    `;
    this._typeHTML(textEl, html, 8, () => {
      // Self-grade pills
      const gradeContainer = document.createElement('div');
      gradeContainer.className = 'ai-chat-quick-replies';
      gradeContainer.innerHTML = `
        <button class="ai-chat-pill ai-chat-pill--grade" id="chatSelfCorrect">
          <span class="ai-chat-pill__text">✓ I got it right</span>
        </button>
        <button class="ai-chat-pill ai-chat-pill--grade" id="chatSelfIncorrect">
          <span class="ai-chat-pill__text">✗ I missed it</span>
        </button>
      `;
      this.chatThread.appendChild(gradeContainer);
      this._scrollToBottom();

      gradeContainer.querySelector('#chatSelfCorrect').addEventListener('click', () => {
        gradeContainer.querySelectorAll('.ai-chat-pill').forEach(b => b.classList.add('ai-chat-pill--locked'));
        gradeContainer.querySelector('#chatSelfCorrect').classList.add('ai-chat-pill--correct');
        this._addUserMessage('I got it right ✓');
        this._showFeedbackAsMessage(true, challenge, 'Self-graded: Correct', () => {
          this._finalizeAnswer(true, -1, timeMs, userAnswer);
        });
      });

      gradeContainer.querySelector('#chatSelfIncorrect').addEventListener('click', () => {
        gradeContainer.querySelectorAll('.ai-chat-pill').forEach(b => b.classList.add('ai-chat-pill--locked'));
        gradeContainer.querySelector('#chatSelfIncorrect').classList.add('ai-chat-pill--incorrect');
        this._addUserMessage('I missed it ✗');
        this._showFeedbackAsMessage(false, challenge, 'Self-graded: Incorrect', () => {
          this._finalizeAnswer(false, -1, timeMs, userAnswer);
        });
      });
    });
    this._scrollToBottom();
  }

  // === Follow-Up Questions ===

  _checkFollowUp(correct) {
    const challenge = this.currentChallenge;
    if (correct && challenge.followUp) {
      this.followUpActive = true;
      this.followUpAnswered = false;
      this.answered = false;

      // Show follow-up as AI message
      const typingEl = this._createTypingIndicator();
      this.chatThread.appendChild(typingEl);
      this._scrollToBottom();

      setTimeout(() => {
        if (!this.chatThread) return;
        typingEl.remove();
        const msg = this._createAIMessage();
        const textEl = msg.querySelector('.ai-msg__text');
        this.chatThread.appendChild(msg);
        const html = `
          <div class="ai-msg__badge-row">
            <span class="badge" style="font-size:10px;padding:2px 8px;border-color:var(--zone-accent);color:var(--zone-accent);">⚡ FOLLOW-UP</span>
          </div>
          <div class="ai-msg__narrative">${this._renderMarkdown(challenge.followUp.narrative)}</div>
        `;
        this._typeHTML(textEl, html, 8, () => {
          this._showTextInput('Answer the follow-up...');
        });
        this._scrollToBottom();
      }, 800);
    } else {
      this._showNextButton(correct);
    }
  }

  async _handleFollowUpTextSubmit(answer) {
    this.followUpAnswered = true;
    this.answered = true;
    const fu = this.currentChallenge.followUp;

    this._addUserMessage(answer);
    this._disableTextInput();

    const typingEl = this._createTypingIndicator();
    this.chatThread.appendChild(typingEl);
    this._scrollToBottom();

    let correct = false;
    let feedback = '';
    let evalFailed = false;

    try {
      const { evaluateShortAnswer } = await import('../services/ai.js');
      const result = await evaluateShortAnswer(fu, answer);
      correct = result.correct;
      feedback = result.feedback;
      evalFailed = result.evalFailed;
    } catch (e) {
      feedback = fu.correct_answer || fu.explanation;
      correct = true;
      evalFailed = true;
    }

    typingEl.remove();

    if (evalFailed) {
      // Self-grade for follow-up
      const msg = this._createAIMessage();
      const textEl = msg.querySelector('.ai-msg__text');
      this.chatThread.appendChild(msg);
      const html = `
        <p style="margin-bottom:8px;">🤔 Compare with expected:</p>
        <div style="background:var(--bg-interactive);padding:var(--space-3);border-radius:var(--radius-md);margin:8px 0;">
          <p style="font-size:var(--text-sm);">${this._renderMarkdown(fu.correct_answer || fu.explanation)}</p>
        </div>
      `;
      this._typeHTML(textEl, html, 8, () => {
        const gradeContainer = document.createElement('div');
        gradeContainer.className = 'ai-chat-quick-replies';
        gradeContainer.innerHTML = `
          <button class="ai-chat-pill ai-chat-pill--grade" id="chatFuCorrect">
            <span class="ai-chat-pill__text">✓ I got it</span>
          </button>
          <button class="ai-chat-pill ai-chat-pill--grade" id="chatFuIncorrect">
            <span class="ai-chat-pill__text">✗ I missed it</span>
          </button>
        `;
        this.chatThread.appendChild(gradeContainer);
        this._scrollToBottom();

        gradeContainer.querySelector('#chatFuCorrect').addEventListener('click', () => {
          gradeContainer.querySelectorAll('.ai-chat-pill').forEach(b => b.classList.add('ai-chat-pill--locked'));
          this._addUserMessage('I got it ✓');
          this._finalizeFollowUp(true, answer);
        });
        gradeContainer.querySelector('#chatFuIncorrect').addEventListener('click', () => {
          gradeContainer.querySelectorAll('.ai-chat-pill').forEach(b => b.classList.add('ai-chat-pill--locked'));
          this._addUserMessage('I missed it ✗');
          this._finalizeFollowUp(false, answer);
        });
      });
      this._scrollToBottom();
    } else {
      this._showFollowUpFeedback(correct, feedback, fu, () => {
        this._finalizeFollowUp(correct, answer);
      });
    }
  }

  _showFollowUpFeedback(correct, feedback, fu, onComplete) {
    const msg = this._createAIMessage();
    const textEl = msg.querySelector('.ai-msg__text');
    this.chatThread.appendChild(msg);
    const html = `
      <span style="color:${correct ? 'var(--correct)' : 'var(--incorrect)'};">${correct ? '✓ Correct' : '✗ Not quite'}</span>
      ${feedback ? `<p style="font-size:var(--text-sm);margin-top:6px;">${this._renderMarkdown(feedback)}</p>` : ''}
      <p style="font-size:var(--text-sm);margin-top:6px;color:var(--text-secondary);">${this._renderMarkdown(fu.explanation)}</p>
      ${fu.pro_tip ? `
        <div class="explanation-panel__protip" style="margin-top:8px;">
          <span>💡</span>
          <span>${this._renderMarkdown(fu.pro_tip)}</span>
        </div>
      ` : ''}
    `;
    this._typeHTML(textEl, html, 8, onComplete);
    this._scrollToBottom();
  }

  _finalizeFollowUp(correct, answer) {
    const fu = this.currentChallenge.followUp;

    if (navigator.vibrate) {
      try { navigator.vibrate(correct ? 40 : [100, 50, 100]); } catch (e) {}
    }

    if (this.onAnswer) {
      this.onAnswer({
        questionId: fu.id,
        selectedIndex: -1,
        correct,
        timeMs: 0,
        isFollowUp: true,
      });
    }

    this._showNextButton(correct);
  }

  // === Feedback & Next ===

  _showFeedbackAsMessage(correct, challenge, extraFeedback = '', onComplete) {
    const typingEl = this._createTypingIndicator();
    this.chatThread.appendChild(typingEl);
    this._scrollToBottom();

    setTimeout(() => {
      if (!this.chatThread) return;
      typingEl.remove();

      const msg = this._createAIMessage();
      const textEl = msg.querySelector('.ai-msg__text');

      let html = `
        <div class="ai-msg__verdict ai-msg__verdict--${correct ? 'correct' : 'incorrect'}">
          ${correct ? '✓ Correct!' : '✗ Incorrect'}
        </div>
      `;

      if (extraFeedback) {
        html += `<p style="font-size:var(--text-sm);margin-top:6px;color:${correct ? 'var(--correct)' : 'var(--incorrect)'};">${this._renderMarkdown(extraFeedback)}</p>`;
      }

      html += `<p style="font-size:var(--text-sm);margin-top:6px;line-height:1.6;color:var(--text-secondary);">${this._renderMarkdown(challenge.explanation)}</p>`;

      if (challenge.complexity) {
        html += `
          <div style="display:flex;gap:var(--space-4);margin-top:8px;font-family:var(--font-mono);font-size:var(--text-xs);color:var(--text-secondary);">
            <span>Time: <strong style="color:var(--zone-accent);">${this._renderMarkdown(challenge.complexity.time)}</strong></span>
            <span>Space: <strong style="color:var(--zone-accent);">${this._renderMarkdown(challenge.complexity.space)}</strong></span>
          </div>
        `;
      }

      if (challenge.pro_tip) {
        html += `
          <div class="explanation-panel__protip" style="margin-top:8px;">
            <span>💡</span>
            <span>${this._renderMarkdown(challenge.pro_tip)}</span>
          </div>
        `;
      }

      this.chatThread.appendChild(msg);
      this._typeHTML(textEl, html, 8, onComplete);
      this._scrollToBottom();
    }, 400);
  }

  _finalizeAnswer(correct, selectedIndex, timeMs, userAnswer = null) {
    if (this.onAnswer) {
      this.onAnswer({
        questionId: this.currentChallenge.id,
        selectedIndex,
        correct,
        timeMs,
        ...(userAnswer ? { userAnswer } : {}),
      });
    }

    // Check for follow-up with a minor delay so the flow feels organic
    setTimeout(() => {
      if (!this.chatThread) return;
      this._checkFollowUp(correct);
    }, 400);
  }

  _showNextButton(correct = true) {
    // Add a "continue" pill at the end
    setTimeout(() => {
      if (!this.chatThread) return;
      const container = document.createElement('div');
      container.className = 'ai-chat-next-container';
      container.style.cssText = 'display: flex; flex-direction: column; gap: var(--space-2); align-items: center; width: 100%;';
      
      const showExplainBtn = !correct && this.currentChallenge && this.currentChallenge.type !== 'short_answer';

      container.innerHTML = `
        ${showExplainBtn ? `
          <button class="btn btn--secondary btn--block" id="chatExplainBtn" style="border: 2px solid var(--border-subtle); display: flex; align-items: center; justify-content: center; gap: var(--space-2); min-height: 48px; font-size: var(--text-base); width: 100%; max-width: 320px;">
            <svg viewBox="0 0 24 24" fill="currentColor" style="width: 20px; height: 20px; flex-shrink: 0;"><path d="M21 10.975V8a2 2 0 0 0-2-2h-6V4.688c.305-.274.5-.668.5-1.11a1.5 1.5 0 0 0-3 0c0 .442.195.836.5 1.11V6H5a2 2 0 0 0-2 2v2.998l-.072.005A.999.999 0 0 0 2 12v2a1 1 0 0 0 1 1v5a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-5a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1.025zM9 13.5a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3zm6 0a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3z"/></svg>
            <span>Explain My Choice / Why Was I Wrong?</span>
          </button>
        ` : ''}
        <button class="ai-chat-next-btn" id="chatNextBtn" style="width: 100%; max-width: 200px;">
          Next Question →
        </button>
      `;
      this.chatThread.appendChild(container);
      this._scrollToBottom();

      container.querySelector('#chatNextBtn').addEventListener('click', () => {
        container.remove();
        if (this.onNext) this.onNext();
      });

      if (showExplainBtn) {
        container.querySelector('#chatExplainBtn').addEventListener('click', () => {
          const btn = container.querySelector('#chatExplainBtn');
          if (btn) {
            btn.disabled = true;
            btn.innerHTML = 'Analyzing choice<span class="animated-dots"><span>.</span><span>.</span><span>.</span></span>';
            this._handleChatExplainChoice(btn);
          }
        });
      }
    }, 600);
  }

  async _handleChatExplainChoice(explainBtn) {
    if (!this.chatThread) return;

    // Show "thinking" typing indicator
    const typingEl = this._createTypingIndicator();
    this.chatThread.appendChild(typingEl);
    this._scrollToBottom();

    try {
      const challenge = this.currentChallenge;
      const selectedAnswerText = this._getSelectedAnswerText();
      
      const { analyzeAnswerChoice } = await import('../services/ai.js');
      const result = await analyzeAnswerChoice(challenge, selectedAnswerText, false);

      typingEl.remove();
      if (!this.chatThread) return;

      const msg = this._createAIMessage();
      const textEl = msg.querySelector('.ai-msg__text');
      this.chatThread.appendChild(msg);

      if (result.userIsActuallyRight) {
        const html = `
          <div style="font-weight:var(--weight-bold); color:var(--correct); margin-bottom:4px; display:flex; align-items:center; gap:8px;">
            <span>🎉</span> AI Analysis (Question Flagged)
          </div>
          <div style="font-size:var(--text-sm); line-height:1.6; text-align: left;">
            ${this._renderMarkdown(result.analysis)}
          </div>
          <div style="margin-top:8px; padding:8px; border-radius:6px; background:rgba(74, 222, 128, 0.1); border-left:3px solid var(--correct); font-size:var(--text-xs); color:var(--correct); text-align: left;">
            <span>✅</span> <strong>Score Override:</strong> ELO loss reversed, life restored, and credit given!
          </div>
        `;
        this._typeHTML(textEl, html, 8, () => {
          if (typeof this.onAnswerOverride === 'function') {
            this.onAnswerOverride();
          }
        });
      } else {
        const html = `
          <div style="font-weight:var(--weight-bold); margin-bottom:4px; display:flex; align-items:center; gap:8px;">
            <svg viewBox="0 0 24 24" fill="currentColor" style="width:18px; height:18px; color:var(--zone-accent, var(--text-primary)); flex-shrink:0;"><path d="M21 10.975V8a2 2 0 0 0-2-2h-6V4.688c.305-.274.5-.668.5-1.11a1.5 1.5 0 0 0-3 0c0 .442.195.836.5 1.11V6H5a2 2 0 0 0-2 2v2.998l-.072.005A.999.999 0 0 0 2 12v2a1 1 0 0 0 1 1v5a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-5a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1.025zM9 13.5a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3zm6 0a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3z"/></svg> AI Choice Analysis
          </div>
          <div style="font-size:var(--text-sm); line-height:1.6; text-align: left;">
            ${this._renderMarkdown(result.analysis)}
          </div>
          <div style="margin-top: 8px;" id="chatContestMount-${this.messageCount}"></div>
        `;

        this._typeHTML(textEl, html, 8, () => {
          const mount = textEl.querySelector(`#chatContestMount-${this.messageCount}`);
          if (mount) {
            mount.innerHTML = `
              <button class="btn btn--ghost btn--block" id="chatContestBtn" style="border: 1px dashed var(--border-medium); font-size:var(--text-xs); color:var(--text-secondary); min-height:32px; display:flex; align-items:center; justify-content:center; gap:4px; width: 100%;">
                <span>🙋‍♂️</span> I still think I'm right (Request Audit)
              </button>
            `;
            mount.querySelector('#chatContestBtn').addEventListener('click', () => {
              this._renderChatContestForm(selectedAnswerText, mount, result.analysis);
            });
          }
        });
      }
    } catch (e) {
      typingEl.remove();
      if (!this.chatThread) return;

      const msg = this._createAIMessage();
      const textEl = msg.querySelector('.ai-msg__text');
      this.chatThread.appendChild(msg);

      const html = `
        <div style="font-weight:var(--weight-bold); color:var(--incorrect); margin-bottom:4px;">
          ⚠️ AI Choice Analysis Error
        </div>
        <div style="font-size:var(--text-sm);">${e.message}</div>
      `;
      this._typeHTML(textEl, html, 8);
    } finally {
      if (explainBtn && explainBtn.parentNode) {
        explainBtn.remove();
      }
    }
  }

  _renderChatContestForm(selectedAnswerText, mountEl, originalAnalysisText) {
    mountEl.innerHTML = `
      <div style="margin-top: 8px; border: 1px solid var(--border-medium); padding: 12px; border-radius: 8px; text-align: left; background: var(--bg-surface-tint);">
        <div style="font-weight:var(--weight-bold); font-size:var(--text-sm); margin-bottom:4px; display:flex; align-items:center; gap:6px;">
          <span>🙋‍♂️</span> File an Appeal
        </div>
        <p style="font-size:11px; color:var(--text-secondary); margin-bottom:8px; line-height:1.4;">
          Explain why your choice is correct. G.A.L.E. will audit your reasoning.
        </p>
        <textarea id="chatAppealReasoning" class="input" placeholder="Explain your logic here..." style="width:100%; min-height:60px; font-size:12px; margin-bottom:8px; padding:6px; border-radius:6px; border:1px solid var(--border-medium); background:var(--bg-input); color:var(--text-primary); resize:vertical; font-family:inherit;"></textarea>
        <div style="display:flex; gap:6px;">
          <button class="btn btn--primary" id="chatSubmitAppealBtn" style="flex:1; min-height:30px; font-size:11px; display:flex; align-items:center; justify-content:center; padding: 0 8px;">Submit Appeal</button>
          <button class="btn btn--secondary" id="chatCancelAppealBtn" style="min-height:30px; font-size:11px; padding: 0 8px;">Cancel</button>
        </div>
      </div>
    `;

    mountEl.querySelector('#chatCancelAppealBtn').addEventListener('click', () => {
      mountEl.innerHTML = `
        <button class="btn btn--ghost btn--block" id="chatContestBtn" style="border: 1px dashed var(--border-medium); font-size:var(--text-xs); color:var(--text-secondary); min-height:32px; display:flex; align-items:center; justify-content:center; gap:4px; width: 100%;">
          <span>🙋‍♂️</span> I still think I'm right (Request Audit)
        </button>
      `;
      mountEl.querySelector('#chatContestBtn').addEventListener('click', () => {
        this._renderChatContestForm(selectedAnswerText, mountEl, originalAnalysisText);
      });
    });

    mountEl.querySelector('#chatSubmitAppealBtn').addEventListener('click', () => {
      const reasoning = mountEl.querySelector('#chatAppealReasoning').value.trim();
      if (!reasoning) return;
      this._handleChatContest(selectedAnswerText, reasoning, mountEl);
    });
    this._scrollToBottom();
  }

  async _handleChatContest(selectedAnswerText, reasoning, mountEl) {
    mountEl.innerHTML = `
      <div style="margin-top:8px; padding:12px; border-radius:8px; border: 1px solid var(--border-medium); text-align: center; background: var(--bg-surface-tint);">
        <div style="width: 24px; height: 24px; border: 2.5px solid var(--border-medium); border-top: 2.5px solid var(--zone-accent, var(--text-primary)); border-radius: 50%; animation: spin 1s linear infinite; margin: 0 auto 8px auto;"></div>
        <div style="font-weight:var(--weight-bold); font-size: 12px;">Auditing Question Logic...</div>
        <p class="text-dim" style="font-size: 11px; margin-top: 2px;">G.A.L.E. is reviewing your code logic appeal.</p>
        <style>@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }</style>
      </div>
    `;
    this._scrollToBottom();

    try {
      const { analyzeAnswerChoice } = await import('../services/ai.js');
      const result = await analyzeAnswerChoice(this.currentChallenge, selectedAnswerText, false, true, reasoning);

      if (result.userIsActuallyRight) {
        mountEl.innerHTML = `
          <div style="margin-top:8px; padding:8px; border-radius:6px; background:rgba(74, 222, 128, 0.1); border-left:3px solid var(--correct); font-size:var(--text-xs); color:var(--correct); text-align: left;">
            <div style="font-weight:var(--weight-bold); margin-bottom:4px; display:flex; align-items:center; gap:4px;">
              <span>🎉</span> Question Flagged & Credit Awarded!
            </div>
            <div style="margin-bottom:8px;">${this._renderMarkdown(result.analysis)}</div>
            <div><span>✅</span> <strong>Score Override:</strong> ELO loss reversed, life restored, and credit given!</div>
          </div>
        `;
        if (navigator.vibrate) {
          try { navigator.vibrate(40); } catch(e) {}
        }
        if (typeof this.onAnswerOverride === 'function') {
          this.onAnswerOverride();
        }
      } else {
        mountEl.innerHTML = `
          <div style="margin-top:8px; padding:8px; border-radius:6px; border:1px solid var(--incorrect-border); font-size:var(--text-sm); line-height:1.5; color:var(--text-secondary); text-align: left;">
            <div style="font-weight:var(--weight-bold); color:var(--incorrect); margin-bottom:4px; display:flex; align-items:center; gap:4px;">
              <span>❌</span> Audit Unsuccessful
            </div>
            <div>${this._renderMarkdown(result.analysis)}</div>
          </div>
        `;
      }
      this._scrollToBottom();
    } catch (e) {
      mountEl.innerHTML = `
        <div style="margin-top:8px; padding:8px; border-radius:6px; border:1px solid var(--incorrect-border); font-size:var(--text-sm); line-height:1.5; color:var(--text-secondary); text-align: left;">
          <div style="font-weight:var(--weight-bold); color:var(--incorrect); margin-bottom:4px;">
            ⚠️ Audit Failed
          </div>
          <div>${e.message}</div>
          <button class="btn btn--secondary btn--block mt-2" id="chatRetryAppealBtn" style="font-size: var(--text-xs); min-height: 28px;">Try Again</button>
        </div>
      `;
      mountEl.querySelector('#chatRetryAppealBtn')?.addEventListener('click', () => {
        this._handleChatContest(selectedAnswerText, reasoning, mountEl);
      });
      this._scrollToBottom();
    }
  }

  _getSelectedAnswerText() {
    const c = this.currentChallenge;
    if (!c) return 'None';
    const type = this._getEffectiveType(c);

    if (type === 'short_answer' || type === 'predict_output') {
      const textarea = this.el?.querySelector('#chatShortAnswer') || this.el?.querySelector('#shortAnswer');
      if (textarea && textarea.value.trim()) return textarea.value.trim();
      if (this.userAnswer) return this.userAnswer;
    }

    if (type === 'cloze') {
      if (this.selectedTokenIndex !== null && c.options?.[this.selectedTokenIndex]) {
        return c.options[this.selectedTokenIndex];
      }
      if (this.userAnswer) return this.userAnswer;
    }

    if (type === 'ordering') {
      if (this.sortingSlotsState && this.shuffledItems) {
        const filled = this.sortingSlotsState
          .filter(idx => idx !== null && idx !== undefined)
          .map((shuffledIdx, i) => `${i + 1}. ${this.shuffledItems[shuffledIdx]?.text || ''}`)
          .join('\n');
        if (filled) return filled;
      }
      if (this.userAnswer) return this.userAnswer;
    }

    if (type === 'bug_hunt') {
      const lines = (c.code_snippet || '').replace(/\\n/g, '\n').replace(/\\t/g, '\t').split('\n');
      if (this.selectedIndex !== null && this.selectedIndex !== -1) {
        const lineText = lines[this.selectedIndex] ? `Line ${this.selectedIndex + 1}: ${lines[this.selectedIndex]}` : `Line ${this.selectedIndex + 1}`;
        if (c.options?.[this.selectedIndex]) {
          return `${lineText} (${c.options[this.selectedIndex]})`;
        }
        return lineText;
      }
    }

    if (type === 'complexity') {
      if (this.selectedIndex !== null && c.options?.[this.selectedIndex]) {
        return c.options[this.selectedIndex];
      }
    }

    if (this.selectedIndex !== null && this.selectedIndex !== -1 && c.options?.[this.selectedIndex] !== undefined) {
      return c.options[this.selectedIndex];
    }

    if (this.userAnswer) return this.userAnswer;

    return 'None';
  }

  // === DOM Helpers ===

  _createAIMessage() {
    const msg = document.createElement('div');
    msg.className = 'ai-msg ai-msg--bot';
    msg.innerHTML = `
      <div class="ai-msg__avatar">
        <svg viewBox="0 0 24 24" fill="currentColor" width="16" height="16">
          <path d="M12 3a9 9 0 0 0 9 9 9 9 0 0 0-9 9 9 9 0 0 0-9-9 9 9 0 0 0 9-9z M19 4a3 3 0 0 0 3 3 3 3 0 0 0-3 3 3 3 0 0 0-3-3 3 3 0 0 0 3-3z"/>
        </svg>
      </div>
      <div class="ai-msg__bubble">
        <div class="ai-msg__text"></div>
      </div>
    `;
    return msg;
  }

  _addUserMessage(text) {
    const msg = document.createElement('div');
    msg.className = 'ai-msg ai-msg--user';
    msg.innerHTML = `
      <div class="ai-msg__bubble">
        <div class="ai-msg__text">${this._renderMarkdown(text)}</div>
      </div>
    `;
    this.chatThread.appendChild(msg);
    this._scrollToBottom();
  }

  _createTypingIndicator() {
    const indicator = document.createElement('div');
    indicator.className = 'ai-msg ai-msg--bot ai-typing-indicator-wrap';
    indicator.innerHTML = `
      <div class="ai-msg__avatar">
        <svg viewBox="0 0 24 24" fill="currentColor" width="16" height="16">
          <path d="M12 3a9 9 0 0 0 9 9 9 9 0 0 0-9 9 9 9 0 0 0-9-9 9 9 0 0 0 9-9z M19 4a3 3 0 0 0 3 3 3 3 0 0 0-3 3 3 3 0 0 0-3-3 3 3 0 0 0 3-3z"/>
        </svg>
      </div>
      <div class="ai-msg__bubble ai-typing-bubble">
        <div class="ai-typing-indicator">
          <span></span><span></span><span></span>
        </div>
      </div>
    `;
    return indicator;
  }

  _showTextInput(placeholder = 'Type your answer...') {
    const input = this.el?.querySelector('#chatInput');
    const inputBar = this.el?.querySelector('#chatInputBar');
    if (input) {
      input.value = '';
      input.placeholder = placeholder;
      input.disabled = false;
      input.style.height = 'auto';
    }
    if (inputBar) inputBar.style.display = 'flex';
    const sendBtn = this.el?.querySelector('#chatSendBtn');
    if (sendBtn) sendBtn.disabled = true;

    // Focus the input after a short delay
    setTimeout(() => input?.focus(), 100);
  }

  _hideTextInput() {
    const inputBar = this.el?.querySelector('#chatInputBar');
    if (inputBar) inputBar.style.display = 'none';
  }

  _disableTextInput() {
    const input = this.el?.querySelector('#chatInput');
    const sendBtn = this.el?.querySelector('#chatSendBtn');
    if (input) input.disabled = true;
    if (sendBtn) sendBtn.disabled = true;
  }

  _resetInputArea() {
    const input = this.el?.querySelector('#chatInput');
    if (input) {
      input.value = '';
      input.disabled = false;
      input.style.height = 'auto';
    }
    const inputBar = this.el?.querySelector('#chatInputBar');
    if (inputBar) inputBar.style.display = 'flex';
    const sendBtn = this.el?.querySelector('#chatSendBtn');
    if (sendBtn) sendBtn.disabled = true;
  }

  _scrollToBottom() {
    if (this.chatThread) {
      requestAnimationFrame(() => {
        this.chatThread.scrollTop = this.chatThread.scrollHeight;
      });
    }
  }

  // === Utility ===

  _getEffectiveType(c) {
    if (c.type === 'short_answer') return 'short_answer';
    if (c.type === 'predict_output') return 'predict_output';
    if (c.type === 'cloze') return 'cloze';
    if (c.type === 'bug_hunt') return 'bug_hunt';
    if (c.type === 'ordering') return 'ordering';
    if (c.type === 'complexity') return 'complexity';

    if (c.options && c.options.length > 0 && c.options.every(opt => {
      const trimmed = String(opt).trim();
      return trimmed.startsWith('O(') || trimmed.startsWith('O (');
    })) {
      return 'complexity';
    }

    return c.type || 'mcq';
  }

  _escapeHTML(str) {
    if (!str) return '';
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  _renderMarkdown(text) {
    if (!text) return '';
    let rendered = String(text)
      .replace(/```(?:[a-z]*\r?\n)?([\s\S]*?)```/g, '<pre class="text-mono" style="background:var(--bg-surface);padding:var(--space-3);border-radius:8px;overflow-x:auto;margin:var(--space-2) 0;"><code>$1</code></pre>')
      .replace(/\*\*(.*?)\*\*/g, '<strong style="color:var(--text-primary);">$1</strong>')
      .replace(/\*(.*?)\*/g, '<em style="color:var(--text-primary);">$1</em>')
      .replace(/`([^`]+)`/g, '<code class="text-mono" style="background:var(--bg-surface);padding:2px 6px;border-radius:4px;">$1</code>')
      .replace(/\$([^\$]+)\$/g, '<code class="text-mono" style="background:var(--bg-surface);padding:2px 6px;border-radius:4px;">$1</code>')
      .replace(/(^|\s)'([^' ]+)'(?=\s|[.,!?;:]|$)/g, '$1<code class="text-mono" style="background:var(--bg-surface);padding:2px 6px;border-radius:4px;">$2</code>')
      .replace(/^>\s?(.*)$/gm, '<blockquote style="border-left:4px solid var(--border-subtle);padding-left:var(--space-3);margin:var(--space-2) 0;color:var(--text-secondary);">$1</blockquote>')
      .replace(/^---$/gm, '<hr style="border:none;border-top:1px solid var(--border-subtle);margin:var(--space-4) 0;">')
      .replace(/^\s*[\*|-]\s+(.*)$/gm, '<div style="display:flex;gap:var(--space-2);margin-bottom:var(--space-1);"><span>•</span><span>$1</span></div>')
      .replace(/\n/g, '<br>');
    return rendered;
  }

  _spawnSuccessParticles(element) {
    if (!element) return;
    const rect = element.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;
    const colors = ['#4ade80', '#60a5fa', '#fbcfe8', '#fef08a', '#c084fc'];
    for (let i = 0; i < 15; i++) {
      const p = document.createElement('div');
      p.className = 'success-particle';
      p.style.left = `${x}px`;
      p.style.top = `${y}px`;
      p.style.background = colors[Math.floor(Math.random() * colors.length)];
      const angle = Math.random() * Math.PI * 2;
      const velocity = 30 + Math.random() * 60;
      p.style.setProperty('--tx', `${Math.cos(angle) * velocity}px`);
      p.style.setProperty('--ty', `${Math.sin(angle) * velocity - 15}px`);
      document.body.appendChild(p);
      setTimeout(() => p.remove(), 700);
    }
  }

  destroy() {
    this.el = null;
    this.chatThread = null;
    this.currentChallenge = null;
  }
}
