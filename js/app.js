const App = {
    init: function() {
        this.loadGameState();
        this.bindEvents();
        this.renderCaseList();
        this.renderDoctorsList();
        this.renderProjectsList();
        this.renderRanking();
        this.renderWrongList();
        this.updateUserInfo();
    },

    loadGameState: function() {
        GameState.totalScore = GameLogic.getScore();
        GameState.playerName = GameLogic.getPlayerName();
        GameState.wrongAnswers = GameLogic.getWrongAnswers();
        GameState.completedCases = GameLogic.getCompletedCases();
    },

    bindEvents: function() {
        const self = this;

        document.querySelectorAll('.nav-btn').forEach(btn => {
            btn.addEventListener('click', function() {
                const module = this.dataset.module;
                self.switchModule(module);
            });
        });

        document.getElementById('caseFilter').addEventListener('change', function() {
            self.renderCaseList(this.value);
        });

        document.getElementById('randomCaseBtn').addEventListener('click', function() {
            const filter = document.getElementById('caseFilter').value;
            const randomCase = GameLogic.getRandomCase(filter);
            self.startCase(randomCase);
        });

        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.addEventListener('click', function() {
                const tab = this.dataset.tab;
                self.switchTab(tab);
            });
        });

        document.getElementById('viewProfileBtn').addEventListener('click', function() {
            self.switchModule('profile');
            self.switchTab('suggestion');
        });

        document.getElementById('goToTriageBtn').addEventListener('click', function() {
            self.switchModule('triage');
            self.renderTriageOptions();
        });

        document.getElementById('backToDialogueBtn').addEventListener('click', function() {
            self.switchModule('dialogue');
        });

        document.getElementById('submitTriageBtn').addEventListener('click', function() {
            self.submitTriage();
        });



        document.getElementById('nextCaseBtn').addEventListener('click', function() {
            self.nextCase();
        });

        document.getElementById('clearWrongBtn').addEventListener('click', function() {
            if (confirm('确定要清空所有错题记录吗？')) {
                GameLogic.clearWrongAnswers();
                self.loadGameState();
                self.renderWrongList();
            }
        });

        document.getElementById('practiceWrongBtn').addEventListener('click', function() {
            self.practiceWrongAnswers();
        });

        document.getElementById('modalClose').addEventListener('click', function() {
            self.closeModal();
        });

        document.getElementById('modal').addEventListener('click', function(e) {
            if (e.target === this) {
                self.closeModal();
            }
        });

        document.getElementById('playerName').addEventListener('click', function() {
            self.editPlayerName();
        });
    },

    switchModule: function(moduleName) {
        document.querySelectorAll('.module').forEach(mod => {
            mod.classList.remove('active');
        });
        document.getElementById('module-' + moduleName).classList.add('active');

        document.querySelectorAll('.nav-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        document.querySelector('.nav-btn[data-module="' + moduleName + '"]').classList.add('active');

        GameState.currentModule = moduleName;

        if (moduleName === 'review') {
            this.renderWrongList();
        } else if (moduleName === 'ranking') {
            this.renderRanking();
        } else if (moduleName === 'profile') {
            this.renderCustomerProfile();
            this.renderSuggestion();
        }
    },

    switchTab: function(tabName) {
        document.querySelectorAll('.tab-content').forEach(content => {
            content.classList.remove('active');
        });
        document.getElementById(tabName + '-tab').classList.add('active');

        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        document.querySelector('.tab-btn[data-tab="' + tabName + '"]').classList.add('active');

        if (tabName === 'customer') {
            this.renderCustomerProfile();
        } else if (tabName === 'suggestion') {
            this.renderSuggestion();
        } else if (tabName === 'compare') {
            this.renderCompare();
        }
    },

    updateUserInfo: function() {
        document.getElementById('playerName').textContent = GameState.playerName;
        document.getElementById('totalScore').textContent = GameState.totalScore;
    },

    editPlayerName: function() {
        const name = prompt('请输入您的姓名：', GameState.playerName);
        if (name && name.trim()) {
            GameLogic.savePlayerName(name.trim());
            this.updateUserInfo();
            this.renderRanking();
        }
    },

    renderCaseList: function(filter = 'all') {
        const caseListEl = document.getElementById('caseList');
        let cases = GameData.customerCases;
        
        if (filter !== 'all') {
            cases = cases.filter(c => c.department === filter);
        }

        caseListEl.innerHTML = cases.map(c => {
            const channel = GameLogic.getChannelInfo(c.channel);
            const hasRisk = c.hiddenRisks.some(r => r.severity === 'danger');
            const riskClass = hasRisk ? 'danger' : (c.hiddenRisks.length > 0 ? 'warning' : '');
            
            return `
                <div class="case-card" data-case-id="${c.id}">
                    <div class="case-card-header">
                        <div class="case-avatar">${c.avatar}</div>
                        <div class="case-info">
                            <h3>${c.name} · ${c.age}岁</h3>
                            <p class="case-subtitle">${c.subtitle}</p>
                        </div>
                    </div>
                    <p class="case-desc">${c.description}</p>
                    <div class="case-tags">
                        <span class="case-tag info">${c.project}</span>
                        <span class="case-tag">${channel.icon} ${channel.name}</span>
                        ${c.hiddenRisks.length > 0 ? `<span class="case-tag ${riskClass}">⚠️ ${c.hiddenRisks.length}条风险线索</span>` : ''}
                    </div>
                </div>
            `;
        }).join('');

        caseListEl.querySelectorAll('.case-card').forEach(card => {
            card.addEventListener('click', () => {
                const caseId = card.dataset.caseId;
                const caseData = GameLogic.getCaseById(caseId);
                this.startCase(caseData);
            });
        });
    },

    startCase: function(caseData) {
        GameState.currentCase = caseData;
        GameState.askedQuestions = [];
        GameState.collectedInfo = {};
        GameState.revealedRisks = [];
        GameState.selectedTriage = null;
        GameState.dialogueMessages = [];
        GameState.lastResult = null;

        document.getElementById('currentCaseName').textContent = `${caseData.name} · ${caseData.project}`;
        document.getElementById('currentCaseTag').textContent = caseData.subtitle;

        document.getElementById('customerAvatar').textContent = caseData.avatar;
        document.getElementById('customerName').textContent = `${caseData.name} · ${caseData.age}岁`;
        document.getElementById('customerDesc').textContent = caseData.description;
        
        const tagsHtml = caseData.tags.map(tag => 
            `<span class="case-tag">${tag}</span>`
        ).join('');
        document.getElementById('customerTags').innerHTML = tagsHtml;

        const channel = GameLogic.getChannelInfo(caseData.channel);
        document.getElementById('channelName').textContent = `${channel.icon} ${channel.name}`;

        document.getElementById('dialogueMessages').innerHTML = '';
        this.addMessage('customer', caseData.name, caseData.openingMessage);
        this.addMessage('system', '', '系统提示：请通过追问收集顾客信息，特别注意隐藏的风险线索。');

        this.renderInquiryButtons();
        this.renderQuestionProgress();
        this.updateRiskHint();

        document.getElementById('goToTriageBtn').disabled = true;
        document.getElementById('triageResult').classList.add('hidden');

        this.switchModule('dialogue');
    },

    addMessage: function(type, sender, content) {
        const messagesEl = document.getElementById('dialogueMessages');
        const messageEl = document.createElement('div');
        messageEl.className = `message ${type}`;
        
        let senderHtml = '';
        if (sender && type !== 'system') {
            const senderName = type === 'consultant' ? '咨询师（您）' : sender;
            senderHtml = `<div class="sender">${senderName}</div>`;
        }
        
        messageEl.innerHTML = `${senderHtml}<div class="content">${content}</div>`;
        messagesEl.appendChild(messageEl);
        messagesEl.scrollTop = messagesEl.scrollHeight;

        GameState.dialogueMessages.push({ type, sender, content });
    },

    renderInquiryButtons: function() {
        const buttonsEl = document.getElementById('inquiryButtons');
        const shuffledQuestions = GameLogic.shuffleArray([...GameData.keyQuestions]);
        
        buttonsEl.innerHTML = shuffledQuestions.map(q => {
            const isAsked = GameState.askedQuestions.includes(q.id);
            return `
                <button class="inquiry-btn ${isAsked ? 'asked' : ''}" 
                        data-question="${q.id}" 
                        ${isAsked ? 'disabled' : ''}>
                    ${q.required ? '<strong>【必问】</strong>' : ''}${q.question}
                </button>
            `;
        }).join('');

        buttonsEl.querySelectorAll('.inquiry-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const questionId = btn.dataset.question;
                this.askQuestion(questionId);
            });
        });
    },

    renderQuestionProgress: function() {
        const progressEl = document.getElementById('questionProgress');
        const requiredQuestions = GameData.keyQuestions.filter(q => q.required);
        
        progressEl.innerHTML = requiredQuestions.map(q => {
            const isCompleted = GameState.askedQuestions.includes(q.id);
            return `<span class="progress-item ${isCompleted ? 'completed' : ''}">${q.category}</span>`;
        }).join('');
    },

    askQuestion: function(questionId) {
        if (GameState.askedQuestions.includes(questionId)) return;

        const question = GameLogic.getQuestionInfo(questionId);
        if (!question) return;

        this.addMessage('consultant', '', question.question);
        GameState.askedQuestions.push(questionId);

        const response = GameLogic.getCustomerResponse(GameState.currentCase, questionId);
        
        setTimeout(() => {
            this.addMessage('customer', GameState.currentCase.name, response);
            
            const revealedRisks = GameLogic.checkRiskReveal(questionId, GameState.currentCase);
            revealedRisks.forEach(risk => {
                if (!GameState.revealedRisks.some(r => r.id === risk.id)) {
                    GameState.revealedRisks.push(risk);
                    setTimeout(() => {
                        this.addMessage('system', '', `<span class="risk-hint-inline">⚠️ 发现风险线索：${risk.clue}</span>`);
                    }, 500);
                }
            });

            this.updateCollectedInfo(questionId);
            this.renderInquiryButtons();
            this.renderQuestionProgress();
            this.updateRiskHint();
            this.checkCanProceedToTriage();
            this.renderTriageSummary();
        }, 800);
    },

    updateCollectedInfo: function(questionId) {
        const caseData = GameState.currentCase;
        const infoMap = {
            'budget': { key: 'budget', label: '预算范围', value: caseData.budget },
            'injection_history': { key: 'injectionHistory', label: '既往注射史', value: caseData.injectionHistory },
            'blood_clotting': { key: 'bloodClotting', label: '凝血功能', value: caseData.bloodClotting },
            'expectation': { key: 'expectations', label: '效果期待', value: caseData.expectations },
            'allergy': { key: 'allergies', label: '过敏史', value: caseData.allergies },
            'menstrual': { key: 'menstrual', label: '生理期', value: caseData.menstrual },
            'smoke': { key: 'smoking', label: '吸烟史', value: caseData.smoking },
            'previous_surgery': { key: 'previousSurgery', label: '既往手术史', value: caseData.previousSurgery }
        };

        const info = infoMap[questionId];
        if (info) {
            GameState.collectedInfo[info.key] = info;
        }
    },

    updateRiskHint: function() {
        const hintText = GameLogic.getRiskHint(GameState.revealedRisks);
        document.getElementById('riskHintText').textContent = hintText;
    },

    checkCanProceedToTriage: function() {
        const requiredQuestions = GameData.keyQuestions.filter(q => q.required);
        const allRequiredAsked = requiredQuestions.every(q => 
            GameState.askedQuestions.includes(q.id)
        );
        
        document.getElementById('goToTriageBtn').disabled = !allRequiredAsked;
    },

    renderTriageOptions: function() {
        const optionsEl = document.getElementById('triageOptions');
        
        optionsEl.innerHTML = GameData.triagePaths.map(path => {
            const isSelected = GameState.selectedTriage === path.id;
            return `
                <div class="triage-card ${isSelected ? 'selected' : ''}" data-triage="${path.id}">
                    <div class="triage-card-icon">${path.icon}</div>
                    <div class="triage-card-info">
                        <h4>${path.name}</h4>
                        <p>${path.description}</p>
                        <p style="margin-top: 6px; color: var(--text-light); font-size: 12px;">适用场景：${path.when}</p>
                    </div>
                </div>
            `;
        }).join('');

        optionsEl.querySelectorAll('.triage-card').forEach(card => {
            card.addEventListener('click', () => {
                const triageId = card.dataset.triage;
                this.selectTriage(triageId);
            });
        });

        this.renderTriageSummary();
    },

    selectTriage: function(triageId) {
        GameState.selectedTriage = triageId;

        document.querySelectorAll('.triage-card').forEach(card => {
            card.classList.remove('selected');
            if (card.dataset.triage === triageId) {
                card.classList.add('selected');
            }
        });

        document.getElementById('submitTriageBtn').disabled = false;
    },

    renderTriageSummary: function() {
        const summaryEl = document.getElementById('triageSummary');
        const caseData = GameState.currentCase;
        const collectedInfo = GameState.collectedInfo;
        const revealedRisks = GameState.revealedRisks;

        if (!caseData) {
            summaryEl.innerHTML = '<p class="no-data">请先完成情景对话</p>';
            return;
        }

        let html = '';

        html += `
            <div class="summary-item info">
                <h4>基本信息</h4>
                <p><strong>${caseData.name}</strong> · ${caseData.age}岁 · ${caseData.project}</p>
                <p style="margin-top: 4px;">来院渠道：${GameLogic.getChannelInfo(caseData.channel).name}</p>
            </div>
        `;

        if (Object.keys(collectedInfo).length > 0) {
            html += `
                <div class="summary-item info">
                    <h4>已收集信息</h4>
                    ${Object.values(collectedInfo).map(info => 
                        `<p><strong>${info.label}：</strong>${info.value}</p>`
                    ).join('')}
                </div>
            `;
        }

        if (revealedRisks.length > 0) {
            html += `
                <div class="summary-item risk">
                    <h4>已发现风险 (${revealedRisks.length}/${caseData.hiddenRisks.length})</h4>
                    ${revealedRisks.map(risk => 
                        `<p>⚠️ <strong>${risk.clue}</strong> (${risk.severity === 'danger' ? '高风险' : '中等风险'})</p>`
                    ).join('')}
                </div>
            `;
        }

        if (revealedRisks.length < caseData.hiddenRisks.length) {
            html += `
                <div class="summary-item">
                    <h4 style="color: var(--warning-color);">提示</h4>
                    <p>还有 ${caseData.hiddenRisks.length - revealedRisks.length} 条隐藏风险线索未发现，建议继续追问。</p>
                </div>
            `;
        }

        summaryEl.innerHTML = html;
    },

    submitTriage: function() {
        if (!GameState.selectedTriage || !GameState.currentCase) return;

        const caseData = GameState.currentCase;
        const selectedTriage = GameState.selectedTriage;
        const askedQuestions = GameState.askedQuestions;
        const revealedRisks = GameState.revealedRisks;

        const triageScoreResult = GameLogic.calculateTriageScore(selectedTriage, caseData.correctTriage);
        const riskScoreResult = GameLogic.calculateRiskScore(caseData, revealedRisks, askedQuestions);
        const politeScoreResult = GameLogic.calculatePolitenessScore(askedQuestions);

        const scores = {
            triageScore: triageScoreResult.score,
            maxTriageScore: triageScoreResult.maxScore,
            riskScore: riskScoreResult.score,
            maxRiskScore: riskScoreResult.maxScore,
            politeScore: politeScoreResult.score,
            maxPoliteScore: politeScoreResult.maxScore
        };

        const analysis = GameLogic.generateAnalysis(
            caseData, selectedTriage, askedQuestions, revealedRisks, scores
        );

        this.showTriageResult(scores, analysis, triageScoreResult.isCorrect);

        const totalScore = analysis.totalScore;
        const newTotal = GameLogic.saveScore(totalScore);
        GameState.totalScore = newTotal;
        this.updateUserInfo();

        GameLogic.saveCompletedCase(caseData.id, totalScore, caseData, analysis, selectedTriage);

        const isWrongCase = GameLogic.autoSaveWrongCase(caseData, selectedTriage, askedQuestions, revealedRisks, scores, analysis);
        this.renderWrongList();

        GameState.lastResult = {
            caseData: caseData,
            selectedTriage: selectedTriage,
            askedQuestions: [...askedQuestions],
            revealedRisks: [...revealedRisks],
            scores: scores,
            analysis: analysis
        };

        const saveWrongBtn = document.getElementById('saveWrongBtn');
        if (isWrongCase) {
            saveWrongBtn.style.display = 'inline-block';
            saveWrongBtn.textContent = '✅ 已自动加入错题集（风险漏失严重）';
            saveWrongBtn.disabled = true;
        } else {
            saveWrongBtn.style.display = 'none';
        }
    },

    showTriageResult: function(scores, analysis, isCorrect) {
        const resultEl = document.getElementById('triageResult');
        
        document.getElementById('resultIcon').textContent = isCorrect ? '🎉' : '💡';
        document.getElementById('resultTitle').textContent = 
            `训练完成！评级：${analysis.level}（${analysis.totalScore}分）`;

        const triagePercent = (scores.triageScore / scores.maxTriageScore) * 100;
        const riskPercent = (scores.riskScore / scores.maxRiskScore) * 100;
        const politePercent = (scores.politeScore / scores.maxPoliteScore) * 100;

        document.getElementById('triageScoreBar').style.width = triagePercent + '%';
        document.getElementById('riskScoreBar').style.width = riskPercent + '%';
        document.getElementById('politeScoreBar').style.width = politePercent + '%';

        document.getElementById('triageScore').textContent = `${scores.triageScore}/${scores.maxTriageScore}分`;
        document.getElementById('riskScore').textContent = `${scores.riskScore}/${scores.maxRiskScore}分`;
        document.getElementById('politeScore').textContent = `${scores.politeScore}/${scores.maxPoliteScore}分`;
        document.getElementById('totalScoreResult').textContent = `${analysis.totalScore}/${analysis.maxScore}分`;

        let analysisHtml = '';

        analysisHtml += `<div class="teacher-review-section">
            <h4>👩‍🏫 培训老师复盘</h4>`;
        
        if (analysis.teacherReview.praise.length > 0) {
            analysis.teacherReview.praise.forEach(item => {
                analysisHtml += `<div class="teacher-review-item praise">${item}</div>`;
            });
        }
        if (analysis.teacherReview.warn.length > 0) {
            analysis.teacherReview.warn.forEach(item => {
                analysisHtml += `<div class="teacher-review-item warn">${item}</div>`;
            });
        }
        if (analysis.teacherReview.flow.length > 0) {
            analysis.teacherReview.flow.forEach(item => {
                analysisHtml += `<div class="teacher-review-item flow">${item}</div>`;
            });
        }
        analysisHtml += `</div>`;

        if (analysis.contraindicationLessons.length > 0) {
            analysis.contraindicationLessons.forEach(lesson => {
                analysisHtml += `
                    <div class="contraindication-lesson">
                        <h5>${lesson.title} <span class="importance-tag">${lesson.importance}</span></h5>
                        <p><strong>为什么重要：</strong>${lesson.why}</p>
                        <p class="consequence">⚠️ ${lesson.consequence}</p>
                    </div>
                `;
            });
        }

        if (analysis.correctParts.length > 0) {
            analysisHtml += `<div class="analysis-summary-correct">
                <div class="analysis-summary-title">✅ 完成得不错的 (${analysis.correctParts.length})</div>`;
            analysis.correctParts.forEach(p => {
                analysisHtml += `<div class="analysis-summary-item">${p}</div>`;
            });
            analysisHtml += `</div>`;
        }

        if (analysis.wrongParts.length > 0) {
            analysisHtml += `<div class="analysis-summary-wrong">
                <div class="analysis-summary-title">❌ 决策问题 (${analysis.wrongParts.length})</div>`;
            analysis.wrongParts.forEach(p => {
                analysisHtml += `<div class="analysis-summary-item">${p}</div>`;
            });
            analysisHtml += `</div>`;
        }

        if (analysis.missedParts.length > 0) {
            analysisHtml += `<div class="analysis-summary-missed">
                <div class="analysis-summary-title">⚠️ 遗漏信息 (${analysis.missedParts.length})</div>`;
            analysis.missedParts.forEach(p => {
                analysisHtml += `<div class="analysis-summary-item">${p}</div>`;
            });
            analysisHtml += `</div>`;
        }

        if (analysis.teacherReview.knowledge.length > 0) {
            analysisHtml += `<div class="teacher-review-section" style="background: linear-gradient(135deg, #e3f2fd 0%, #fff 100%); border-left-color: var(--info-color);">
                <h4 style="color: #1565c0;">📚 相关知识点</h4>`;
            analysis.teacherReview.knowledge.forEach(item => {
                analysisHtml += `<div class="teacher-review-item knowledge" style="color: #1565c0;">${item}</div>`;
            });
            analysisHtml += `</div>`;
        }

        analysisHtml += `
            <div class="analysis-section">
                <h5>🚨 重要风险提示</h5>
                <p>${analysis.riskWarning}</p>
            </div>
            <div class="analysis-section">
                <h5>📋 标准操作流程</h5>
                <p>${analysis.bestPractice}</p>
            </div>
        `;

        document.getElementById('analysisContent').innerHTML = analysisHtml;

        resultEl.classList.remove('hidden');
        resultEl.scrollIntoView({ behavior: 'smooth' });
    },

    renderWrongList: function() {
        const wrongListEl = document.getElementById('wrongList');
        const wrongAnswers = GameLogic.getWrongAnswers();

        if (wrongAnswers.length === 0) {
            wrongListEl.innerHTML = '<p class="no-data">🎉 暂无错题记录，你做得很棒！</p>';
            return;
        }

        let roadmapHtml = '';
        const roadmap = GameLogic.getLearningRoadmap();
        if (roadmap) {
            roadmapHtml = `<div class="learning-roadmap" style="background: linear-gradient(135deg, #f3e5f5 0%, #e8eaf6 100%); padding: 20px; border-radius: 12px; margin-bottom: 20px; border: 1px solid #ce93d8;">
                <h3 style="margin-bottom: 8px; color: #6a1b9a;">🗺️ 个人成长档案</h3>
                <p style="color: var(--text-secondary); margin-bottom: 16px; font-size: 13px;">每个薄弱点独立追踪，案例练对后仍保留已改善记录。点击薄弱点可展开查看明细。</p>
                <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 12px;">`;
            
            Object.keys(roadmap).forEach(key => {
                const cat = roadmap[key];
                if (cat.total === 0) return;
                const pct = cat.total > 0 ? Math.round((cat.improved / cat.total) * 100) : 0;
                const barColor = pct >= 80 ? '#4caf50' : pct >= 50 ? '#ff9800' : '#f44336';
                roadmapHtml += `<div class="roadmap-card" data-roadmap-key="${key}" style="background: white; padding: 16px; border-radius: 10px; border-left: 4px solid ${barColor}; cursor: pointer;">
                    <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 8px;">
                        <span style="font-size: 24px;">${cat.icon}</span>
                        <h4 style="margin: 0; flex: 1;">${cat.label}</h4>
                        <span style="font-size: 12px; font-weight: 700; color: ${barColor};">${cat.improved}/${cat.total} 已改善</span>
                    </div>
                    <div style="background: #f5f5f5; border-radius: 4px; height: 8px; overflow: hidden; margin-bottom: 6px;">
                        <div style="background: ${barColor}; height: 100%; width: ${pct}%; border-radius: 4px;"></div>
                    </div>
                    <p style="font-size: 12px; color: ${barColor}; margin: 0 0 10px 0; font-weight: 600;">改善率 ${pct}%</p>
                    <div class="roadmap-detail" style="display: none; border-top: 1px solid #eee; padding-top: 10px; max-height: 200px; overflow-y: auto;">
                        ${cat.items.map(item => {
                            const delta = item.improved && item.improvedScore ? ` (+${item.improvedScore - item.originalScore}分)` : '';
                            return `<div style="padding: 8px; background: ${item.improved ? '#f1f8e9' : '#ffebee'}; border-radius: 6px; margin-bottom: 6px; font-size: 12px; line-height: 1.6;">
                                <div style="display: flex; justify-content: space-between;">
                                    <strong style="color: ${item.improved ? '#2e7d32' : '#c62828'};">${item.improved ? '✅' : '❌'} ${item.caseName}</strong>
                                    <span style="color: var(--text-light);">${item.caseProject}</span>
                                </div>
                                <div style="color: var(--text-secondary); margin-top: 2px;">
                                    首次出错：${item.firstWrong || '-'} ｜ 最近重练：${item.lastPractice || '-'}${delta}
                                </div>
                                ${item.improved ? '<div style="color: #2e7d32; margin-top: 2px;">已补上风险和追问 ✓</div>' : '<div style="color: #c62828; margin-top: 2px;">点击「重新练习」补齐薄弱点</div>'}
                            </div>`;
                        }).join('')}
                    </div>
                </div>`;
            });
            
            roadmapHtml += `</div></div>`;

            setTimeout(() => {
                document.querySelectorAll('.roadmap-card').forEach(card => {
                    card.addEventListener('click', () => {
                        const detail = card.querySelector('.roadmap-detail');
                        if (detail) {
                            detail.style.display = detail.style.display === 'none' ? 'block' : 'none';
                        }
                    });
                });
            }, 50);
        }

        wrongListEl.innerHTML = roadmapHtml + wrongAnswers.map(wrong => {
            const selectedPath = GameLogic.getTriagePathInfo(wrong.selectedTriage);
            const correctPath = GameLogic.getTriagePathInfo(wrong.correctTriage);
            const totalScore = wrong.scores.triageScore + wrong.scores.riskScore + wrong.scores.politeScore;
            const maxScore = wrong.scores.maxTriageScore + wrong.scores.maxRiskScore + wrong.scores.maxPoliteScore;
            const isTriageError = wrong.errorType === 'triage_error';
            const wrongCardClass = isTriageError ? '' : 'risk-type';
            const errorTypeLabel = isTriageError ? '分诊错误' : '风险漏失严重';
            const riskPercentage = Math.round((wrong.scores.riskScore / wrong.scores.maxRiskScore) * 100);

            let extraInfo = '';
            if (!isTriageError) {
                extraInfo = `
                    <div style="background: #e8f5e9; padding: 10px 12px; border-radius: 6px; margin-top: 8px; border-left: 3px solid var(--success-color);">
                        <p style="color: #2e7d32; font-size: 13px; margin: 0;">
                            ✅ <strong>分诊正确</strong>，但因<strong>风险得分仅 ${riskPercentage}%</strong>（高危漏失太多），自动进入错题集
                        </p>
                    </div>
                `;
            }

            return `
                <div class="wrong-card ${wrongCardClass}" data-wrong-id="${wrong.id}">
                    <div class="wrong-card-header">
                        <h3>
                            <span class="error-type-tag ${isTriageError ? 'triage' : 'risk'}">${errorTypeLabel}</span>
                            ${wrong.caseName} · ${wrong.caseProject}
                        </h3>
                        <span class="wrong-date">${wrong.date}</span>
                    </div>
                    <div class="wrong-card-content">
                        <p><strong>案例：</strong>${wrong.caseSubtitle}</p>
                        <p>
                            <strong>您的选择：</strong>${selectedPath?.name || '未知'}
                            ${isTriageError ? 
                                `<span style="color: var(--danger-color); font-weight: 500;">❌ （正确应是：${correctPath?.name || '未知'}）</span>` :
                                `<span style="color: var(--success-color); font-weight: 500;">✅ （分诊正确）</span>`
                            }
                        </p>
                        <p>
                            <strong>风险漏失：</strong>
                            <span style="color: var(--danger-color); font-weight: 500;">高危漏${wrong.dangerMissed || 0}个</span>，
                            <span style="color: var(--warning-color); font-weight: 500;">中危漏${wrong.warningMissed || 0}个</span>
                        </p>
                        <p><strong>本次得分：</strong>${totalScore}/${maxScore}分 （风险得分：${wrong.scores.riskScore}/${wrong.scores.maxRiskScore}分）</p>
                        ${extraInfo}
                    </div>
                    <div class="wrong-card-actions">
                        <button class="btn btn-primary" onclick="App.practiceWrongCase('${wrong.caseId}')">🔄 重新练习</button>
                        <button class="btn btn-secondary" onclick="App.viewWrongAnalysis('${wrong.id}')">📖 详细解析</button>
                        <button class="btn btn-danger" onclick="App.removeWrongAnswer('${wrong.id}')">🗑️ 移除</button>
                    </div>
                </div>
            `;
        }).join('');
    },

    practiceWrongCase: function(caseId) {
        const caseData = GameLogic.getCaseById(caseId);
        if (caseData) {
            this.startCase(caseData);
        }
    },

    viewWrongAnalysis: function(wrongId) {
        const wrongAnswers = GameLogic.getWrongAnswers();
        const wrong = wrongAnswers.find(w => w.id === wrongId);
        if (!wrong) return;

        const caseData = GameLogic.getCaseById(wrong.caseId);
        if (!caseData) return;

        const analysis = GameLogic.generateAnalysis(
            caseData, wrong.selectedTriage, wrong.askedQuestions, wrong.revealedRisks, wrong.scores
        );

        let analysisHtml = `
            <h3 style="margin-bottom: 16px; color: var(--primary-color);">${caseData.name} - ${caseData.project} 详细解析</h3>
        `;

        analysisHtml += `<div class="teacher-review-section" style="margin-bottom: 16px;">
            <h4>👩‍🏫 培训老师复盘</h4>`;
        if (analysis.teacherReview.praise.length > 0) {
            analysis.teacherReview.praise.forEach(item => {
                analysisHtml += `<div class="teacher-review-item praise">${item}</div>`;
            });
        }
        if (analysis.teacherReview.warn.length > 0) {
            analysis.teacherReview.warn.forEach(item => {
                analysisHtml += `<div class="teacher-review-item warn">${item}</div>`;
            });
        }
        if (analysis.teacherReview.flow.length > 0) {
            analysis.teacherReview.flow.forEach(item => {
                analysisHtml += `<div class="teacher-review-item flow">${item}</div>`;
            });
        }
        analysisHtml += `</div>`;

        if (analysis.contraindicationLessons.length > 0) {
            analysis.contraindicationLessons.forEach(lesson => {
                analysisHtml += `
                    <div class="contraindication-lesson" style="margin-bottom: 16px;">
                        <h5>${lesson.title} <span class="importance-tag">${lesson.importance}</span></h5>
                        <p><strong>为什么重要：</strong>${lesson.why}</p>
                        <p class="consequence">⚠️ ${lesson.consequence}</p>
                    </div>
                `;
            });
        }

        if (analysis.missedParts.length > 0) {
            analysisHtml += `
                <div style="background: #fff3e0; padding: 12px 16px; border-radius: 8px; margin-bottom: 16px; border-left: 4px solid var(--warning-color);">
                    <h4 style="color: var(--warning-color); margin-bottom: 8px;">⚠️ 遗漏的关键点</h4>
                    ${analysis.missedParts.map(p => `<p style="line-height: 1.8; color: var(--text-secondary); margin: 4px 0;">${p}</p>`).join('')}
                </div>
            `;
        }

        if (analysis.teacherReview.knowledge.length > 0) {
            analysisHtml += `
                <div style="background: #e3f2fd; padding: 12px 16px; border-radius: 8px; margin-bottom: 16px; border-left: 4px solid var(--info-color);">
                    <h4 style="color: var(--info-color); margin-bottom: 8px;">📚 相关知识点</h4>
                    ${analysis.teacherReview.knowledge.map(item => `<p style="line-height: 1.8; color: #1565c0; margin: 4px 0;">${item}</p>`).join('')}
                </div>
            `;
        }

        const weakPointLabels = analysis.weakPoints.map(wp => {
            const labelColors = {
                triage: { color: 'danger', text: '🚨' },
                flow: { color: 'warning', text: '📋' },
                risk: { color: 'danger', text: '⚠️' },
                depth: { color: 'info', text: '💡' },
                excellent: { color: 'success', text: '🎉' }
            };
            const style = labelColors[wp.type] || labelColors.risk;
            return `<span class="weak-point-tag" style="background: ${style.color === 'danger' ? '#ffebee' : style.color === 'warning' ? '#fff3e0' : style.color === 'success' ? '#e8f5e9' : '#e3f2fd'}; color: ${style.color === 'danger' ? '#c62828' : style.color === 'warning' ? '#e65100' : style.color === 'success' ? '#2e7d32' : '#1565c0'}; padding: 4px 12px; border-radius: 20px; font-size: 13px; display: inline-block; margin: 4px 4px 4px 0;">${style.text} ${wp.text}</span>`;
        }).join('');

        analysisHtml += `
            <div class="weak-points-section" style="background: #f5f5f5; padding: 16px; border-radius: 8px; margin-bottom: 16px;">
                <h4 style="margin-bottom: 12px;">🎯 薄弱点标签</h4>
                <div>${weakPointLabels}</div>
            </div>
        `;

        analysisHtml += `
            <div class="suggested-order-section" style="background: #fff8e1; padding: 16px; border-radius: 8px; margin-bottom: 16px; border-left: 4px solid var(--warning-color);">
                <h4 style="color: var(--warning-color); margin-bottom: 12px;">📝 建议追问顺序</h4>
                <p style="color: var(--text-secondary); margin-bottom: 12px;">下次练习时，建议按以下顺序完整询问：</p>
                <div style="display: flex; flex-direction: column; gap: 8px;">
                    ${analysis.suggestedQuestionOrder.map(q => `
                        <div style="display: flex; align-items: center; gap: 12px; padding: 8px 12px; background: ${q.asked ? '#e8f5e9' : '#ffebee'}; border-radius: 6px;">
                            <span style="background: ${q.isRequired ? '#c62828' : '#fb8c00'}; color: white; padding: 2px 8px; border-radius: 4px; font-size: 12px; font-weight: bold;">${q.order}</span>
                            <span style="flex: 1; ${q.asked ? 'text-decoration: line-through; opacity: 0.6;' : ''}">${q.isRequired ? '🔴 必问：' : '🟡 建议：'}${q.category}</span>
                            <span style="font-size: 13px; color: ${q.asked ? 'var(--success-color)' : 'var(--danger-color)'}; font-weight: 500;">${q.asked ? '✅ 已问' : '❌ 漏问'}</span>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;

        analysisHtml += `
            <div class="pitfall-guide-section" style="background: #ffebee; padding: 16px; border-radius: 8px; margin-bottom: 16px; border-left: 4px solid var(--danger-color);">
                <h4 style="color: var(--danger-color); margin-bottom: 12px;">⚠️ 下次练习要重点避开的错误</h4>
                <div style="display: flex; flex-direction: column; gap: 8px;">
                    ${analysis.pitfallGuide.map(p => `
                        <div style="padding: 8px 12px; background: white; border-radius: 6px; line-height: 1.6;">${p}</div>
                    `).join('')}
                </div>
            </div>
        `;

        analysisHtml += `
            <div style="background: #ffebee; padding: 12px 16px; border-radius: 8px; margin-bottom: 16px; border-left: 4px solid var(--danger-color);">
                <h4 style="color: var(--danger-color); margin-bottom: 8px;">🚨 重要风险提示</h4>
                <p style="line-height: 1.8; color: var(--text-secondary);">${analysis.riskWarning}</p>
            </div>
            <div style="background: #e8f5e9; padding: 12px 16px; border-radius: 8px; border-left: 4px solid var(--success-color);">
                <h4 style="color: var(--success-color); margin-bottom: 8px;">📋 标准操作流程</h4>
                <p style="line-height: 1.8; color: var(--text-secondary);">${analysis.bestPractice}</p>
            </div>
        `;

        this.showModal('错题详细解析', analysisHtml);
    },

    removeWrongAnswer: function(wrongId) {
        if (confirm('确定要从错题集中移除这条记录吗？')) {
            GameLogic.removeFromWrongAnswers(wrongId);
            this.renderWrongList();
        }
    },

    practiceWrongAnswers: function() {
        const wrongAnswers = GameLogic.getWrongAnswers();
        if (wrongAnswers.length === 0) {
            this.showModal('提示', '📚 错题集是空的，你是学霸！继续保持！');
            return;
        }

        const randomIndex = Math.floor(Math.random() * wrongAnswers.length);
        const wrong = wrongAnswers[randomIndex];
        const caseData = GameLogic.getCaseById(wrong.caseId);
        
        if (caseData) {
            this.startCase(caseData);
        }
    },

    renderDoctorsList: function() {
        const doctorsEl = document.getElementById('doctorsList');
        doctorsEl.innerHTML = GameData.doctors.map(doc => `
            <div class="doctor-card">
                <div class="doctor-header">
                    <div class="doctor-avatar">${doc.avatar}</div>
                    <div class="doctor-info">
                        <h3>${doc.name}</h3>
                        <p class="doctor-title">${doc.title}</p>
                    </div>
                </div>
                <p class="doctor-specialty">${doc.specialty}</p>
                <p style="font-size: 13px; color: var(--text-secondary); margin-bottom: 12px;">
                    从业经验：${doc.experience} · 完成案例：${doc.cases}
                </p>
                <div class="doctor-tags">
                    ${doc.tags.map(tag => `<span class="case-tag info">${tag}</span>`).join('')}
                </div>
            </div>
        `).join('');
    },

    renderProjectsList: function() {
        const projectsEl = document.getElementById('projectsList');
        projectsEl.innerHTML = GameData.projects.map(proj => `
            <div class="project-card">
                <h3>${proj.name}</h3>
                <p class="project-desc">${proj.description}</p>
                <p style="font-size: 13px; color: var(--text-secondary); margin-bottom: 8px;">
                    <strong>适用人群：</strong>${proj.suitable}
                </p>
                <p style="font-size: 13px; color: var(--text-secondary); margin-bottom: 8px;">
                    <strong>治疗时长：</strong>${proj.duration}
                </p>
                <p style="font-size: 13px; color: var(--text-secondary); margin-bottom: 12px;">
                    <strong>恢复时间：</strong>${proj.recovery}
                </p>
                <div class="project-risk">
                    ⚠️ ${proj.risk}
                </div>
            </div>
        `).join('');
    },

    renderSuggestion: function() {
        const suggestionEl = document.getElementById('suggestionContent');
        const caseData = GameState.currentCase;

        if (!caseData) {
            suggestionEl.innerHTML = '<p class="no-data">💡 请先在案例大厅选择一个顾客案例，系统将为您推荐合适的面诊路径和医生</p>';
            return;
        }

        const correctPath = GameLogic.getTriagePathInfo(caseData.correctTriage);
        const triageRelations = {
            'nurse': [],
            'plastic': ['nurse', 'consultant'],
            'dermatology': ['nurse', 'consultant'],
            'injection': ['nurse', 'consultant'],
            'consultant': ['nurse', 'plastic', 'dermatology', 'injection']
        };
        const alternativePaths = triageRelations[caseData.correctTriage] || [];

        let html = '';

        html += `<div class="suggestion-section">
            <h3>🎯 推荐分诊路径</h3>`;

        html += `<div class="suggestion-path-card recommended">
            <div class="suggestion-path-header">
                <div class="suggestion-path-icon">${correctPath.icon}</div>
                <div class="suggestion-path-info">
                    <h4>${correctPath.name} <span class="suggestion-path-tag best">最佳选择</span></h4>
                    <p>${correctPath.description}</p>
                </div>
            </div>
            <div class="suggestion-path-reason">
                <strong>为什么选这个：</strong>${caseData.triageReason}
            </div>
        </div>`;

        alternativePaths.forEach(pathId => {
            const path = GameLogic.getTriagePathInfo(pathId);
            if (!path) return;
            html += `<div class="suggestion-path-card">
                <div class="suggestion-path-header">
                    <div class="suggestion-path-icon">${path.icon}</div>
                    <div class="suggestion-path-info">
                        <h4>${path.name} <span class="suggestion-path-tag alternative">可接受</span></h4>
                        <p>${path.description}</p>
                    </div>
                </div>
                <div class="suggestion-path-reason">
                    <strong>适用场景：</strong>${path.when}
                </div>
            </div>`;
        });

        const otherPaths = GameData.triagePaths.filter(p => 
            p.id !== caseData.correctTriage && !alternativePaths.includes(p.id)
        );
        otherPaths.forEach(path => {
            let notRecommendReason = '本案例存在重要风险因素，需要先做术前检查/评估，直接见医生可能忽略禁忌症，增加医疗风险。';
            
            if (caseData.correctTriage === 'nurse') {
                notRecommendReason = '🚨 <strong>绝对不建议跳过护士预检直接见医生！</strong>本案例顾客存在重要的风险因素（如凝血问题、基础疾病、哺乳期等），必须先由护士完成生命体征测量、术前抽血、基础疾病确认等6项检查，医生面诊时才能有客观数据支持，避免遗漏禁忌症导致医疗风险。';
            }
            
            html += `<div class="suggestion-path-card not-recommended">
                <div class="suggestion-path-header">
                    <div class="suggestion-path-icon">${path.icon}</div>
                    <div class="suggestion-path-info">
                        <h4>${path.name} <span class="suggestion-path-tag not-ok">不建议</span></h4>
                        <p>${path.description}</p>
                    </div>
                </div>
                <div class="suggestion-path-reason">
                    <strong>为什么不直接选：</strong>${notRecommendReason}
                </div>
            </div>`;
        });

        html += `</div>`;

        html += `<div class="suggestion-section">
            <h3>👨‍⚕️ 推荐面诊医生</h3>`;

        const recommendedDoctors = GameData.doctors.filter(d => {
            if (caseData.department === 'plastic') return d.department === 'plastic';
            if (caseData.department === 'dermatology') return d.department === 'dermatology';
            if (caseData.department === 'injection') return d.department === 'injection';
            if (caseData.correctTriage === 'consultant') return d.department === 'consultant';
            return d.department === caseData.department || d.department === caseData.correctTriage;
        });

        if (recommendedDoctors.length === 0) {
            recommendedDoctors.push(GameData.doctors.find(d => d.department === caseData.department) || GameData.doctors[0]);
        }

        recommendedDoctors.forEach(doc => {
            html += `<div class="recommended-doctor-card">
                <div class="recommended-doctor-avatar">${doc.avatar}</div>
                <div class="recommended-doctor-info">
                    <h4>${doc.name}</h4>
                    <p class="title">${doc.title}</p>
                    <p class="reason">${doc.specialty}</p>
                    <span class="match-tag">⭐ 擅长：${doc.tags.slice(0, 2).join('、')}</span>
                </div>
            </div>`;
        });

        html += `</div>`;

        if (caseData.correctTriage === 'nurse') {
            html += `<div class="suggestion-section">
                <h3>🚨 为什么不能跳过护士预检？</h3>
                <div class="suggestion-knowledge-box">
                    <h4>⚠️ 护士预检是安全第一道防线</h4>
                    <p>本案例顾客存在重要的风险因素，必须先由护士完成以下工作：</p>
                    <ul class="suggestion-checklist" style="margin-top: 12px;">
                        <li class="must">测量生命体征（血压、心率、体温）</li>
                        <li class="must">抽血做术前常规检查（血常规、凝血四项、传染病筛查）</li>
                        <li class="must">确认基础疾病控制情况（高血压、糖尿病等）</li>
                        <li class="must">评估当前身体状况是否适合当天治疗</li>
                        <li class="should">完善病史记录，整理给主治医生参考</li>
                        <li class="should">术前照片拍摄、基础数据测量</li>
                    </ul>
                    <p style="margin-top: 12px;"><strong>跳过预检的风险：</strong>医生面诊时缺乏客观检查数据，可能遗漏重要禁忌症，导致手术风险大幅增加，甚至出现医疗事故。</p>
                </div>
            </div>`;
        }

        html += `<div class="suggestion-section">
            <h3>📋 必问清单检查</h3>
            <ul class="suggestion-checklist">`;

        const requiredQuestions = GameData.keyQuestions.filter(q => q.required);
        const optionalQuestions = GameData.keyQuestions.filter(q => !q.required);

        requiredQuestions.forEach(q => {
            const importance = questionImportance[q.id];
            html += `<li class="must"><strong>${q.category}</strong>（${importance?.importance || '必问'}）：${q.question}</li>`;
        });

        optionalQuestions.forEach(q => {
            const isRelevant = GameLogic.isQuestionRelevantToCase(q.id, caseData);
            if (isRelevant) {
                const importance = questionImportance[q.id];
                html += `<li class="should"><strong>${q.category}</strong>（${importance?.importance || '建议'}）：${q.question}</li>`;
            }
        });

        html += `</ul></div>`;

        suggestionEl.innerHTML = html;
    },

    renderCustomerProfile: function() {
        const profileEl = document.getElementById('customerProfile');
        const caseData = GameState.currentCase;

        if (!caseData) {
            profileEl.innerHTML = '<p class="no-data">请先在案例大厅选择顾客</p>';
            return;
        }

        const collectedInfo = GameState.collectedInfo;
        const revealedRisks = GameState.revealedRisks;

        let html = `
            <div class="detail-item">
                <span class="detail-label">姓名</span>
                <span class="detail-value">${caseData.name}</span>
            </div>
            <div class="detail-item">
                <span class="detail-label">年龄</span>
                <span class="detail-value">${caseData.age}岁</span>
            </div>
            <div class="detail-item">
                <span class="detail-label">咨询项目</span>
                <span class="detail-value">${caseData.project}</span>
            </div>
            <div class="detail-item">
                <span class="detail-label">来院渠道</span>
                <span class="detail-value">${GameLogic.getChannelInfo(caseData.channel).name}</span>
            </div>
            <div class="detail-item">
                <span class="detail-label">主诉</span>
                <span class="detail-value">${caseData.description}</span>
            </div>
        `;

        if (Object.keys(collectedInfo).length > 0) {
            html += `<h4 style="margin: 16px 0 12px; color: var(--info-color);">✅ 已收集信息</h4>`;
            Object.values(collectedInfo).forEach(info => {
                html += `
                    <div class="detail-item">
                        <span class="detail-label">${info.label}</span>
                        <span class="detail-value">${info.value}</span>
                    </div>
                `;
            });
        }

        if (revealedRisks.length > 0) {
            html += `<h4 style="margin: 16px 0 12px; color: var(--danger-color);">🚨 已发现风险 (${revealedRisks.length}/${caseData.hiddenRisks.length})</h4>`;
            revealedRisks.forEach(risk => {
                html += `
                    <div class="detail-item">
                        <span class="detail-label">风险等级</span>
                        <span class="detail-value" style="color: var(--${risk.severity === 'danger' ? 'danger' : 'warning'}-color); font-weight: 500;">
                            ${risk.severity === 'danger' ? '🔴 高风险' : '🟡 中风险'}
                        </span>
                    </div>
                    <div class="detail-item">
                        <span class="detail-label">风险内容</span>
                        <span class="detail-value" style="color: var(--${risk.severity === 'danger' ? 'danger' : 'warning'}-color);">
                            ${risk.clue}
                        </span>
                    </div>
                `;
            });
        }

        if (revealedRisks.length < caseData.hiddenRisks.length) {
            html += `
                <div class="detail-item" style="margin-top: 16px;">
                    <span class="detail-label" style="color: var(--warning-color);">💡 提示</span>
                    <span class="detail-value" style="color: var(--warning-color);">
                        还有 ${caseData.hiddenRisks.length - revealedRisks.length} 条隐藏风险未发现，建议继续追问！
                    </span>
                </div>
            `;
        }

        profileEl.innerHTML = html;
    },

    renderCompare: function() {
        const compareEl = document.getElementById('compareContent');
        const caseData = GameState.currentCase;

        if (!caseData) {
            compareEl.innerHTML = '<p class="no-data">🔄 请先在案例大厅选择一个顾客案例，系统将为您匹配相似案例进行对比学习</p>';
            return;
        }

        const similarCases = GameLogic.findSimilarCases(caseData);

        const currentPath = GameLogic.getTriagePathInfo(caseData.correctTriage);
        const currentDept = GameLogic.getDeptName(caseData.department);

        let html = `
            <div class="compare-section" style="margin-bottom: 20px;">
                <h3 style="margin-bottom: 16px;">🔄 案例对比学习</h3>
                <p style="color: var(--text-secondary); margin-bottom: 16px; line-height: 1.6;">
                    通过对比相似案例，理解为什么有的需要先护士预检、有的可以直接皮肤科，有的需要资深咨询师介入。学习分诊的边界判断。
                </p>
            </div>

            <div class="compare-current-case" style="background: linear-gradient(135deg, #e3f2fd 0%, #bbdefb 100%); padding: 20px; border-radius: 12px; margin-bottom: 20px; border: 2px solid var(--primary-color);">
                <div style="display: flex; align-items: center; gap: 16px; margin-bottom: 12px;">
                    <div style="font-size: 48px;">${caseData.avatar}</div>
                    <div style="flex: 1;">
                        <h3 style="margin-bottom: 4px;">当前案例：${caseData.name} · ${caseData.age}岁</h3>
                        <p style="color: var(--text-secondary);">${caseData.subtitle}</p>
                    </div>
                </div>
                <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 12px;">
                    <div style="background: white; padding: 12px; border-radius: 8px;">
                        <p style="font-size: 12px; color: var(--text-secondary); margin-bottom: 4px;">项目</p>
                        <p style="font-weight: 500;">${caseData.project}</p>
                    </div>
                    <div style="background: white; padding: 12px; border-radius: 8px;">
                        <p style="font-size: 12px; color: var(--text-secondary); margin-bottom: 4px;">科室</p>
                        <p style="font-weight: 500;">${currentDept}</p>
                    </div>
                    <div style="background: white; padding: 12px; border-radius: 8px;">
                        <p style="font-size: 12px; color: var(--text-secondary); margin-bottom: 4px;">最佳分诊</p>
                        <p style="font-weight: 500; color: var(--primary-color);">${currentPath.icon} ${currentPath.name}</p>
                    </div>
                    <div style="background: white; padding: 12px; border-radius: 8px;">
                        <p style="font-size: 12px; color: var(--text-secondary); margin-bottom: 4px;">隐藏风险</p>
                        <p style="font-weight: 500; color: ${caseData.hiddenRisks.length > 0 ? 'var(--danger-color)' : 'var(--success-color)'};">${caseData.hiddenRisks.length}个（高危${caseData.hiddenRisks.filter(r=>r.severity==='danger').length}个）</p>
                    </div>
                </div>
                <div style="margin-top: 12px; background: white; padding: 12px; border-radius: 8px;">
                    <p style="font-size: 12px; color: var(--text-secondary); margin-bottom: 4px;">分诊理由</p>
                    <p style="line-height: 1.6;">${caseData.triageReason}</p>
                </div>
            </div>
        `;

        if (similarCases.length === 0) {
            html += '<p class="no-data">暂无足够相似案例可对比</p>';
            compareEl.innerHTML = html;
            return;
        }

        const triageDiff = similarCases.filter(sc => sc.diffTypes.includes('triage'));
        const riskDiff = similarCases.filter(sc => sc.diffTypes.includes('risk') && !sc.diffTypes.includes('triage'));
        const deptDiff = similarCases.filter(sc => sc.diffTypes.includes('department') && !sc.diffTypes.includes('triage') && !sc.diffTypes.includes('risk'));
        const samePath = similarCases.filter(sc => sc.diffTypes.length === 0);

        function renderCompareCard(sc, groupLabel) {
            const scPath = GameLogic.getTriagePathInfo(sc.correctTriage);
            const scDept = GameLogic.getDeptName(sc.department);
            const sameTriage = sc.correctTriage === caseData.correctTriage;

            let borderColor = '#ff9800';
            let bgColor = '#fff3e0';
            if (samePath && sc.diffTypes.length === 0) { borderColor = '#4caf50'; bgColor = '#e8f5e9'; }

            let diffTags = sc.diffTypes.map(dt => {
                if (dt === 'triage') return '<span style="background:#f44336;color:white;padding:2px 8px;border-radius:4px;font-size:11px;">路径不同</span>';
                if (dt === 'risk') return '<span style="background:#ff9800;color:white;padding:2px 8px;border-radius:4px;font-size:11px;">风险差异</span>';
                if (dt === 'department') return '<span style="background:#9c27b0;color:white;padding:2px 8px;border-radius:4px;font-size:11px;">科室不同</span>';
                return '';
            }).join(' ');

            let compareInsight = '';
            if (!sameTriage) {
                if (sc.correctTriage === 'nurse') {
                    compareInsight = `<strong>${sc.name}</strong>需要先护士预检，因为存在明确的手术风险（${sc.hiddenRisks.filter(r=>r.severity==='danger').map(r=>r.clue).slice(0,2).join('、')}），必须先做术前检查，医生不能直接接诊。`;
                } else if (caseData.correctTriage === 'nurse') {
                    compareInsight = `<strong>${caseData.name}</strong>存在手术风险需先护士预检做基础检查，而<strong>${sc.name}</strong>风险较低可直接科室分诊。`;
                } else if (sc.correctTriage === 'senior') {
                    const seniorReasons = [];
                    if (sc.budget && (sc.budget.includes('万') || sc.budget.includes('5') || sc.budget.includes('10'))) seniorReasons.push('预算高，方案设计复杂');
                    if (sc.hiddenRisks.length >= 2) seniorReasons.push(`有${sc.hiddenRisks.length}个风险点需要综合评估`);
                    if (sc.tags && sc.tags.some(t => t.includes('纠纷') || t.includes('复杂') || t.includes('高期望'))) seniorReasons.push('顾客期望值高或有纠纷隐患');
                    compareInsight = `👩‍🏫 <strong>带教老师讲解：</strong>为什么<strong>${sc.name}</strong>不能直接进${GameLogic.getDeptName(sc.department)}，而要先找<strong>资深咨询师</strong>？<br/><br/>因为这类案例存在「${seniorReasons.join('」「') || '需求复杂、风险多' }」等情况。直接推给医生，医生会花大量时间做方案梳理和风险评估，挤占真正面诊的时间。资深咨询师先介入可以：<br/>• 梳理清楚顾客的真实诉求，避免方案走偏<br/>• 提前识别所有禁忌症和风险点，做好预案<br/>• 评估预算匹配度，避免浪费医生时间<br/>• 如果有纠纷隐患，提前做好沟通铺垫，降低投诉率<br/>这就是分诊的"漏斗原理"——越复杂的案例，越需要资深的人先过滤。`;
                } else if (caseData.correctTriage === 'senior') {
                    compareInsight = `👩‍🏫 <strong>带教老师讲解：</strong>当前案例<strong>${caseData.name}</strong>比较复杂，需要资深咨询师先做方案梳理和风险评估；而<strong>${sc.name}</strong>情况相对简单，可直接进入${GameLogic.getDeptName(sc.department)}。`;
                } else {
                    compareInsight = `<strong>${sc.name}</strong>是无创/微创项目，风险较低，可直接${scPath.name}分诊。`;
                }
            } else {
                compareInsight = `与当前案例走相同的<strong>${currentPath.name}</strong>路径，分诊逻辑一致。`;
            }

            return `
                <div class="compare-case-card" style="background: ${bgColor}; padding: 16px; border-radius: 12px; margin-bottom: 12px; border-left: 4px solid ${borderColor};">
                    <div style="display: flex; align-items: center; gap: 12px; margin-bottom: 10px;">
                        <div style="font-size: 32px;">${sc.avatar}</div>
                        <div style="flex: 1;">
                            <h4 style="margin-bottom: 4px; font-size: 14px;">${sc.name} · ${sc.age}岁 ${diffTags}</h4>
                            <p style="color: var(--text-secondary); font-size: 12px;">${sc.subtitle}</p>
                        </div>
                    </div>
                    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(120px, 1fr)); gap: 8px; margin-bottom: 10px;">
                        <div style="background: white; padding: 8px; border-radius: 6px;">
                            <p style="font-size: 11px; color: var(--text-secondary);">项目</p>
                            <p style="font-weight: 500; font-size: 13px;">${sc.project}</p>
                        </div>
                        <div style="background: white; padding: 8px; border-radius: 6px;">
                            <p style="font-size: 11px; color: var(--text-secondary);">科室</p>
                            <p style="font-weight: 500; font-size: 13px;">${scDept}</p>
                        </div>
                        <div style="background: white; padding: 8px; border-radius: 6px;">
                            <p style="font-size: 11px; color: var(--text-secondary);">最佳分诊</p>
                            <p style="font-weight: 500; font-size: 13px; color: ${sameTriage ? 'var(--success-color)' : 'var(--danger-color)'};">${scPath.icon} ${scPath.name}</p>
                        </div>
                        <div style="background: white; padding: 8px; border-radius: 6px;">
                            <p style="font-size: 11px; color: var(--text-secondary);">隐藏风险</p>
                            <p style="font-weight: 500; font-size: 13px;">${sc.hiddenRisks.length}个</p>
                        </div>
                    </div>
                    <div style="background: white; padding: 10px; border-radius: 6px; margin-bottom: 8px;">
                        <p style="font-size: 11px; color: var(--text-secondary); margin-bottom: 2px;">分诊理由</p>
                        <p style="line-height: 1.5; font-size: 12px;">${sc.triageReason}</p>
                    </div>
                    ${!sameTriage ? `
                    <div style="background: #fff8e1; padding: 10px; border-radius: 6px; border-left: 3px solid #ff9800;">
                        <p style="font-size: 12px; font-weight: 600; color: #e65100; margin-bottom: 4px;">💡 为什么走不同路径？</p>
                        <p style="font-size: 12px; line-height: 1.5; color: var(--text-secondary);">${compareInsight}</p>
                    </div>
                    ` : `
                    <div style="background: #e8f5e9; padding: 10px; border-radius: 6px; border-left: 3px solid #4caf50;">
                        <p style="font-size: 12px; font-weight: 600; color: #2e7d32; margin-bottom: 4px;">✅ 分诊逻辑一致</p>
                        <p style="font-size: 12px; line-height: 1.5; color: var(--text-secondary);">${compareInsight}</p>
                    </div>
                    `}
                </div>
            `;
        }

        if (triageDiff.length > 0) {
            html += `<h4 style="margin-bottom: 12px; color: #c62828;">🔴 推荐路径差异（重点学习）</h4>`;
            triageDiff.forEach(sc => { html += renderCompareCard(sc, '路径差异'); });
        }
        if (riskDiff.length > 0) {
            html += `<h4 style="margin-bottom: 12px; color: #e65100;">🟡 风险等级差异</h4>`;
            riskDiff.forEach(sc => { html += renderCompareCard(sc, '风险差异'); });
        }
        if (deptDiff.length > 0) {
            html += `<h4 style="margin-bottom: 12px; color: #7b1fa2;">🟣 科室差异</h4>`;
            deptDiff.forEach(sc => { html += renderCompareCard(sc, '科室差异'); });
        }
        if (samePath.length > 0) {
            html += `<h4 style="margin-bottom: 12px; color: #2e7d32;">🟢 相同分诊路径</h4>`;
            samePath.forEach(sc => { html += renderCompareCard(sc, '相同路径'); });
        }

        compareEl.innerHTML = html;
    },

    renderRanking: function() {
        const rankData = GameLogic.getRankings();
        const rankings = rankData.rankings;
        
        const first = rankings[0];
        const second = rankings[1];
        const third = rankings[2];

        if (first) {
            document.querySelector('#podiumFirst .podium-avatar').textContent = first.avatar;
            document.querySelector('#podiumFirst .podium-name').textContent = first.name;
            document.querySelector('#podiumFirst .podium-score').textContent = first.score;
        }

        if (second) {
            document.querySelector('#podiumSecond .podium-avatar').textContent = second.avatar;
            document.querySelector('#podiumSecond .podium-name').textContent = second.name;
            document.querySelector('#podiumSecond .podium-score').textContent = second.score;
        }

        if (third) {
            document.querySelector('#podiumThird .podium-avatar').textContent = third.avatar;
            document.querySelector('#podiumThird .podium-name').textContent = third.name;
            document.querySelector('#podiumThird .podium-score').textContent = third.score;
        }

        document.getElementById('myCurrentRank').textContent = rankData.myRank;
        document.getElementById('myLastRank').textContent = rankData.lastRank > 0 ? rankData.lastRank : '--';
        document.getElementById('myTotalScore').textContent = rankData.totalScore;
        document.getElementById('myLastScore').textContent = rankData.lastScore > 0 ? rankData.lastScore : '--';
        document.getElementById('myCompletedCount').textContent = rankData.completedCount + '例';

        const rankCompareBox = document.getElementById('rankCompareBox');
        if (rankData.lastSession) {
            rankCompareBox.classList.remove('hidden');
            const { beforeRank, afterRank, rankChange, score } = rankData.lastSession;
            
            let changeText = '';
            let changeClass = '';
            if (rankChange > 0) {
                changeText = `↑ 上升了 ${rankChange} 名`;
                changeClass = 'up';
            } else if (rankChange < 0) {
                changeText = `↓ 下降了 ${Math.abs(rankChange)} 名`;
                changeClass = 'down';
            } else {
                changeText = '排名不变';
                changeClass = 'same';
            }
            
            document.getElementById('beforeRank').textContent = `第 ${beforeRank} 名`;
            document.getElementById('afterRank').textContent = `第 ${afterRank} 名`;
            document.getElementById('sessionScore').textContent = `${score} 分`;
            document.getElementById('rankChangeText').textContent = changeText;
            document.getElementById('rankChangeText').className = `rank-change-display ${changeClass}`;
        } else {
            rankCompareBox.classList.add('hidden');
        }

        const badgeEl = document.getElementById('rankChangeBadge');
        const effectiveRankChange = rankData.lastSession ? rankData.lastSession.rankChange : rankData.rankChange;
        if (rankData.lastSession && effectiveRankChange !== 0) {
            badgeEl.classList.remove('hidden');
            if (effectiveRankChange > 0) {
                badgeEl.className = 'rank-change-badge up';
                badgeEl.textContent = `↑ 上升${effectiveRankChange}名`;
            } else {
                badgeEl.className = 'rank-change-badge down';
                badgeEl.textContent = `↓ 下降${Math.abs(effectiveRankChange)}名`;
            }
        } else if (rankData.lastSession) {
            badgeEl.classList.remove('hidden');
            badgeEl.className = 'rank-change-badge same';
            badgeEl.textContent = '排名不变';
        } else {
            badgeEl.classList.add('hidden');
        }

        const trendEl = document.getElementById('trainingTrend');
        const allCompleted = GameLogic.getCompletedCases();
        if (rankData.rankHistory && rankData.rankHistory.length > 0 && allCompleted.length > 0) {
            trendEl.classList.remove('hidden');
            const history = rankData.rankHistory.slice(0, 5);
            trendEl.innerHTML = `
                <h4 style="margin-bottom: 12px; color: var(--primary-color);">📈 最近训练趋势 <span style="font-size: 12px; font-weight: 400; color: var(--text-secondary);">（点击查看明细）</span></h4>
                <div style="display: flex; flex-direction: column; gap: 8px;">
                    ${history.map((h, i) => {
                        let changeIcon = '', changeColor = '';
                        if (h.rankChange > 0) { changeIcon = '↑'; changeColor = '#2e7d32'; }
                        else if (h.rankChange < 0) { changeIcon = '↓'; changeColor = '#c62828'; }
                        else { changeIcon = '→'; changeColor = '#757575'; }
                        const session = allCompleted[i];
                        const caseName = session?.caseName || '未知案例';
                        const caseProject = session?.caseProject || '';
                        return `<div class="trend-item" data-history-index="${i}" style="cursor: pointer; display: flex; align-items: center; gap: 10px; padding: 10px 14px; background: ${i === 0 ? '#e3f2fd' : 'white'}; border-radius: 8px; ${i === 0 ? 'border: 1px solid var(--primary-light);' : 'border: 1px solid transparent;'} transition: all 0.2s;">
                            <span style="font-size: 12px; color: var(--text-light); min-width: 70px;">${h.date}</span>
                            <span style="font-size: 13px; flex: 1;">
                                <strong>${caseName}</strong>
                                ${caseProject ? `<span style="color: var(--text-light); font-size: 12px; margin-left: 4px;">· ${caseProject}</span>` : ''}
                            </span>
                            <span style="font-size: 13px; font-weight: 600; min-width: 50px; text-align: right;">${h.score}分</span>
                            <span style="font-size: 12px; color: ${changeColor}; font-weight: 600;">${h.rankChange > 0 ? '↑' + h.rankChange : h.rankChange < 0 ? '↓' + Math.abs(h.rankChange) : '→'}</span>
                        </div>`;
                    }).join('')}
                </div>
            `;

            setTimeout(() => {
                const trendItems = trendEl.querySelectorAll('.trend-item');
                trendItems.forEach(item => {
                    item.addEventListener('click', (e) => {
                        const idx = parseInt(item.dataset.historyIndex);
                        const session = allCompleted[idx];
                        if (!session) return;
                        let html = `
                            <h3 style="margin-bottom: 16px; color: var(--primary-color);">${session.caseName || '训练明细'} - ${session.date}</h3>
                            <div style="background: #f5f5f5; padding: 16px; border-radius: 8px; margin-bottom: 16px;">
                                <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 12px;">
                                    <div><strong>案例：</strong>${session.caseName || '-'}</div>
                                    <div><strong>项目：</strong>${session.caseProject || '-'}</div>
                                    <div><strong>得分：</strong>${session.score}分</div>
                                    <div><strong>总分：</strong>${session.totalScore || session.score}/${session.maxScore || 100}分</div>
                                    <div><strong>分诊：</strong>${session.triageCorrect ? '✅ 正确' : '❌ 错误'}</div>
                                    <div><strong>提问数：</strong>${session.askedCount || 0}个</div>
                                    <div><strong>高危漏失：</strong>${session.dangerMissed || 0}个</div>
                                    <div><strong>中危漏失：</strong>${session.warningMissed || 0}个</div>
                                    <div><strong>训练前排名：</strong>第${session.beforeRank || '-'}名</div>
                                    <div><strong>训练后排名：</strong>第${session.afterRank || '-'}名</div>
                                </div>
                                <div style="margin-top: 12px; padding: 10px; background: white; border-radius: 6px; border-left: 4px solid ${session.rankChange > 0 ? '#4caf50' : session.rankChange < 0 ? '#f44336' : '#9e9e9e'};">
                                    <strong>名次变化：</strong>${session.rankChange > 0 ? '↑ 上升了 ' + session.rankChange + ' 名' : session.rankChange < 0 ? '↓ 下降了 ' + Math.abs(session.rankChange) + ' 名' : '排名不变'}
                                </div>
                            </div>
                            <div style="display: flex; gap: 10px; flex-wrap: wrap;">
                                <button class="btn btn-primary" onclick="App.practiceWrongCase('${session.caseId}'); App.closeModal();">🔄 重新练习该案例</button>
                        `;
                        if (session.isWrongCase) {
                            html += `<button class="btn btn-secondary" onclick="App.switchModule('review'); App.closeModal();">📚 去错题复盘查看</button>`;
                        } else {
                            html += `<button class="btn btn-secondary" onclick="App.switchModule('review'); App.closeModal();">📚 查看成长档案</button>`;
                        }
                        if (session.caseId) {
                            html += `<button class="btn" style="background: var(--info-color); color: white;" onclick="App.startCase(GameLogic.getCaseById('${session.caseId}')); App.closeModal();">👁️ 从情景对话开始重练</button>`;
                        }
                        html += `</div>`;
                        App.showModal('训练明细', html);
                    });
                    item.addEventListener('mouseenter', () => { item.style.background = '#e8eaf6'; item.style.border = '1px solid var(--primary-light)'; });
                    item.addEventListener('mouseleave', () => {
                        const idx = parseInt(item.dataset.historyIndex);
                        if (idx === 0) { item.style.background = '#e3f2fd'; item.style.border = '1px solid var(--primary-light)'; }
                        else { item.style.background = 'white'; item.style.border = '1px solid transparent'; }
                    });
                });
            }, 50);
        } else {
            trendEl.classList.add('hidden');
        }

        const recentScoresEl = document.getElementById('recentScoresTags');
        if (rankData.recentScores && rankData.recentScores.length > 0) {
            recentScoresEl.innerHTML = rankData.recentScores.map((s, i) => {
                let cls = 'low';
                if (s.score >= 80) cls = 'good';
                else if (s.score >= 60) cls = 'medium';
                const rankInfo = s.afterRank ? ` 第${s.afterRank}名` : '';
                return `<span class="recent-score-tag ${cls}" title="${s.date}${rankInfo}">${s.score}分</span>`;
            }).join('');
        } else {
            recentScoresEl.innerHTML = '<span style="color: var(--text-light); font-size: 13px;">暂无训练记录</span>';
        }

        const listEl = document.getElementById('rankingList');
        const otherRankings = rankings.slice(3);
        
        listEl.innerHTML = otherRankings.map((rank, index) => {
            const recentScoreInfo = rank.recentScore > 0 ? 
                `<span class="recent-score-info ${rank.recentScore >= 80 ? 'good' : ''}">(本次+${rank.recentScore})</span>` : '';
            return `
                <div class="ranking-item ${rank.isCurrentUser ? 'current-user' : ''}">
                    <span class="rank-number">${index + 4}</span>
                    <span class="rank-avatar">${rank.avatar}</span>
                    <span class="rank-name">${rank.name}${rank.isCurrentUser ? '（我）' : ''}</span>
                    <span class="rank-score">${rank.score}分${recentScoreInfo}</span>
                </div>
            `;
        }).join('');

        const currentUserIndex = rankings.findIndex(r => r.isCurrentUser);
        if (currentUserIndex > 2) {
            const currentEl = listEl.querySelector('.current-user');
            if (currentEl) {
                setTimeout(() => {
                    currentEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
                }, 300);
            }
        }
    },

    nextCase: function() {
        const filter = document.getElementById('caseFilter').value;
        const nextCase = GameLogic.getRandomCase(filter);
        this.startCase(nextCase);
    },

    showModal: function(title, content) {
        document.getElementById('modalBody').innerHTML = `
            <h3 style="margin-bottom: 16px; color: var(--primary-color);">${title}</h3>
            <div style="max-height: 60vh; overflow-y: auto;">${content}</div>
        `;
        document.getElementById('modal').classList.remove('hidden');
    },

    closeModal: function() {
        document.getElementById('modal').classList.add('hidden');
    }
};

document.addEventListener('DOMContentLoaded', function() {
    App.init();
});
