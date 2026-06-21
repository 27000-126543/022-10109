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

        document.querySelectorAll('.inquiry-btn').forEach(btn => {
            btn.addEventListener('click', function() {
                const questionId = this.dataset.question;
                self.askQuestion(questionId);
            });
        });

        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.addEventListener('click', function() {
                const tab = this.dataset.tab;
                self.switchTab(tab);
            });
        });

        document.getElementById('viewProfileBtn').addEventListener('click', function() {
            self.switchModule('profile');
            self.switchTab('customer');
        });

        document.getElementById('goToTriageBtn').addEventListener('click', function() {
            self.switchModule('triage');
            self.renderTriageOptions();
        });

        document.getElementById('backToDialogueBtn').addEventListener('click', function() {
            self.switchModule('dialogue');
        });

        document.querySelectorAll('.triage-card').forEach(card => {
            card.addEventListener('click', function() {
                const triageId = this.dataset.triage;
                self.selectTriage(triageId);
            });
        });

        document.getElementById('submitTriageBtn').addEventListener('click', function() {
            self.submitTriage();
        });

        document.getElementById('saveWrongBtn').addEventListener('click', function() {
            self.saveToWrongAnswers();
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
            const requiredClass = q.required ? 'required' : '';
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

        GameLogic.saveCompletedCase(caseData.id, totalScore);
    },

    showTriageResult: function(scores, analysis, isCorrect) {
        const resultEl = document.getElementById('triageResult');
        
        document.getElementById('resultIcon').textContent = isCorrect ? '🎉' : '💡';
        document.getElementById('resultTitle').textContent = isCorrect ? 
            `分诊正确！评级：${analysis.level}` : 
            `分诊完成，评级：${analysis.level}`;

        const triagePercent = (scores.triageScore / scores.maxTriageScore) * 100;
        const riskPercent = (scores.riskScore / scores.maxRiskScore) * 100;
        const politePercent = (scores.politeScore / scores.maxPoliteScore) * 100;

        document.getElementById('triageScoreBar').style.width = triagePercent + '%';
        document.getElementById('riskScoreBar').style.width = riskPercent + '%';
        document.getElementById('politeScoreBar').style.width = politePercent + '%';

        document.getElementById('triageScore').textContent = `${scores.triageScore}分`;
        document.getElementById('riskScore').textContent = `${scores.riskScore}分`;
        document.getElementById('politeScore').textContent = `${scores.politeScore}分`;
        document.getElementById('totalScoreResult').textContent = `${analysis.totalScore}分`;

        let analysisHtml = '';

        if (analysis.correctParts.length > 0) {
            analysisHtml += `
                <div class="analysis-section">
                    <h5>✅ 做得好的地方</h5>
                    ${analysis.correctParts.map(p => `<p class="correct">• ${p}</p>`).join('')}
                </div>
            `;
        }

        if (analysis.wrongParts.length > 0) {
            analysisHtml += `
                <div class="analysis-section">
                    <h5>❌ 需要改进的地方</h5>
                    ${analysis.wrongParts.map(p => `<p class="wrong">• ${p}</p>`).join('')}
                </div>
            `;
        }

        if (analysis.missedParts.length > 0) {
            analysisHtml += `
                <div class="analysis-section">
                    <h5>⚠️ 遗漏的关键点</h5>
                    ${analysis.missedParts.map(p => `<p class="missed">• ${p}</p>`).join('')}
                </div>
            `;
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

        GameState.lastResult = {
            caseData: GameState.currentCase,
            selectedTriage: GameState.selectedTriage,
            askedQuestions: [...GameState.askedQuestions],
            revealedRisks: [...GameState.revealedRisks],
            scores: scores
        };
    },

    saveToWrongAnswers: function() {
        if (!GameState.lastResult) return;

        const { caseData, selectedTriage, askedQuestions, revealedRisks, scores } = GameState.lastResult;
        const saved = GameLogic.saveToWrongAnswers(
            caseData, selectedTriage, askedQuestions, revealedRisks, scores
        );

        if (saved) {
            this.showModal('提示', '已成功加入错题集！');
            GameState.wrongAnswers = GameLogic.getWrongAnswers();
        } else {
            this.showModal('提示', '该案例已在错题集中，无需重复添加。');
        }
    },

    renderWrongList: function() {
        const wrongListEl = document.getElementById('wrongList');
        const wrongAnswers = GameLogic.getWrongAnswers();

        if (wrongAnswers.length === 0) {
            wrongListEl.innerHTML = '<p class="no-data">暂无错题记录，继续加油！</p>';
            return;
        }

        wrongListEl.innerHTML = wrongAnswers.map(wrong => {
            const selectedPath = GameLogic.getTriagePathInfo(wrong.selectedTriage);
            const correctPath = GameLogic.getTriagePathInfo(wrong.correctTriage);
            const totalScore = wrong.scores.triageScore + wrong.scores.riskScore + wrong.scores.politeScore;
            const maxScore = wrong.scores.maxTriageScore + wrong.scores.maxRiskScore + wrong.scores.maxPoliteScore;

            return `
                <div class="wrong-card" data-wrong-id="${wrong.id}">
                    <div class="wrong-card-header">
                        <h3>${wrong.caseName} · ${wrong.caseProject}</h3>
                        <span class="wrong-date">${wrong.date}</span>
                    </div>
                    <div class="wrong-card-content">
                        <p><strong>案例：</strong>${wrong.caseSubtitle}</p>
                        <p><strong>您的选择：</strong>${selectedPath?.name || '未知'} <span class="wrong">→ 错误</span></p>
                        <p><strong>正确选择：</strong>${correctPath?.name || '未知'} <span class="correct">→ 正确</span></p>
                        <p><strong>得分：</strong>${totalScore}/${maxScore}</p>
                    </div>
                    <div class="wrong-card-actions">
                        <button class="btn btn-primary" onclick="App.practiceWrongCase('${wrong.caseId}')">🔄 重新练习</button>
                        <button class="btn btn-secondary" onclick="App.viewWrongAnalysis('${wrong.id}')">📖 查看解析</button>
                        <button class="btn btn-danger" onclick="App.removeWrongAnswer('${wrong.id}')">🗑️ 删除</button>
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

        if (analysis.correctParts.length > 0) {
            analysisHtml += `
                <div class="analysis-section" style="margin-bottom: 16px; padding-left: 16px; border-left: 3px solid var(--success-color);">
                    <h5 style="color: var(--success-color); margin-bottom: 8px;">✅ 做得好的地方</h5>
                    ${analysis.correctParts.map(p => `<p style="color: var(--text-secondary); line-height: 1.8;">• ${p}</p>`).join('')}
                </div>
            `;
        }

        if (analysis.missedParts.length > 0) {
            analysisHtml += `
                <div class="analysis-section" style="margin-bottom: 16px; padding-left: 16px; border-left: 3px solid var(--warning-color);">
                    <h5 style="color: var(--warning-color); margin-bottom: 8px;">⚠️ 遗漏的关键点</h5>
                    ${analysis.missedParts.map(p => `<p style="color: var(--text-secondary); line-height: 1.8;">• ${p}</p>`).join('')}
                </div>
            `;
        }

        analysisHtml += `
            <div class="analysis-section" style="margin-bottom: 16px; padding-left: 16px; border-left: 3px solid var(--danger-color);">
                <h5 style="color: var(--danger-color); margin-bottom: 8px;">🚨 重要风险提示</h5>
                <p style="color: var(--text-secondary); line-height: 1.8;">${analysis.riskWarning}</p>
            </div>
            <div class="analysis-section" style="padding-left: 16px; border-left: 3px solid var(--info-color);">
                <h5 style="color: var(--info-color); margin-bottom: 8px;">📋 标准操作流程</h5>
                <p style="color: var(--text-secondary); line-height: 1.8;">${analysis.bestPractice}</p>
            </div>
        `;

        this.showModal('错题解析', analysisHtml);
    },

    removeWrongAnswer: function(wrongId) {
        if (confirm('确定要删除这条错题记录吗？')) {
            GameLogic.removeFromWrongAnswers(wrongId);
            this.renderWrongList();
        }
    },

    practiceWrongAnswers: function() {
        const wrongAnswers = GameLogic.getWrongAnswers();
        if (wrongAnswers.length === 0) {
            this.showModal('提示', '暂无错题记录，不需要练习！');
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
            html += `<h4 style="margin: 16px 0 12px; color: var(--info-color);">已收集信息</h4>`;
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
            html += `<h4 style="margin: 16px 0 12px; color: var(--danger-color);">已发现风险 (${revealedRisks.length}/${caseData.hiddenRisks.length})</h4>`;
            revealedRisks.forEach(risk => {
                const severityClass = risk.severity === 'danger' ? 'danger' : 'warning';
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
                    <span class="detail-label" style="color: var(--warning-color);">风险提示</span>
                    <span class="detail-value" style="color: var(--warning-color);">
                        还有 ${caseData.hiddenRisks.length - revealedRisks.length} 条隐藏风险未发现，请继续询问！
                    </span>
                </div>
            `;
        }

        profileEl.innerHTML = html;
    },

    renderRanking: function() {
        const rankings = GameLogic.getRankings();
        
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

        const listEl = document.getElementById('rankingList');
        const otherRankings = rankings.slice(3);
        
        listEl.innerHTML = otherRankings.map((rank, index) => `
            <div class="ranking-item ${rank.isCurrentUser ? 'current-user' : ''}">
                <span class="rank-number">${index + 4}</span>
                <span class="rank-avatar">${rank.avatar}</span>
                <span class="rank-name">${rank.name}${rank.isCurrentUser ? '（我）' : ''}</span>
                <span class="rank-score">${rank.score}分</span>
            </div>
        `).join('');

        const currentUserIndex = rankings.findIndex(r => r.isCurrentUser);
        if (currentUserIndex > 2) {
            const currentEl = listEl.querySelector('.current-user');
            if (currentEl) {
                currentEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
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
            <div>${content}</div>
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
