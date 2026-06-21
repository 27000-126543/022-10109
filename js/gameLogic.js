const GameLogic = {
    calculateTriageScore: function(selectedTriage, correctTriage) {
        if (selectedTriage === correctTriage) {
            return { score: 40, maxScore: 40, isCorrect: true };
        }
        
        const triageRelations = {
            'nurse': ['plastic', 'dermatology', 'injection'],
            'plastic': ['nurse', 'consultant'],
            'dermatology': ['nurse', 'consultant'],
            'injection': ['nurse', 'consultant'],
            'consultant': ['nurse', 'plastic', 'dermatology', 'injection']
        };
        
        const acceptableAlternatives = triageRelations[correctTriage] || [];
        if (acceptableAlternatives.includes(selectedTriage)) {
            return { score: 20, maxScore: 40, isCorrect: false };
        }
        
        return { score: 0, maxScore: 40, isCorrect: false };
    },

    calculateRiskScore: function(caseData, revealedRisks, askedQuestions) {
        const totalRisks = caseData.hiddenRisks.length;
        const revealedCount = revealedRisks.length;
        
        let riskScore = 0;
        const maxRiskScore = 30;
        
        revealedRisks.forEach(risk => {
            if (risk.severity === 'danger') {
                riskScore += 15;
            } else if (risk.severity === 'warning') {
                riskScore += 10;
            } else {
                riskScore += 5;
            }
        });
        
        const requiredQuestions = GameData.keyQuestions.filter(q => q.required);
        const askedRequired = requiredQuestions.filter(q => 
            askedQuestions.includes(q.id)
        );
        const requiredBonus = Math.round((askedRequired.length / requiredQuestions.length) * 10);
        riskScore += requiredBonus;
        
        return { 
            score: Math.min(riskScore, maxRiskScore), 
            maxScore: maxRiskScore,
            revealedCount,
            totalRisks
        };
    },

    calculatePolitenessScore: function(askedQuestions) {
        const maxPoliteScore = 30;
        let politeScore = 0;
        
        askedQuestions.forEach(questionId => {
            const question = GameData.keyQuestions.find(q => q.id === questionId);
            if (question && question.polite) {
                politeScore += 5;
            }
        });
        
        const requiredQuestions = GameData.keyQuestions.filter(q => q.required);
        const allRequiredAsked = requiredQuestions.every(q => 
            askedQuestions.includes(q.id)
        );
        
        if (allRequiredAsked) {
            politeScore += 10;
        }
        
        const questionsAsked = askedQuestions.length;
        if (questionsAsked >= 6) {
            politeScore += 5;
        }
        
        return { 
            score: Math.min(politeScore, maxPoliteScore), 
            maxScore: maxPoliteScore,
            questionsAsked
        };
    },

    getCustomerResponse: function(caseData, questionId) {
        const responseMap = {
            'budget': `我的预算大概在${caseData.budget}左右，希望能做到最好的效果。`,
            'injection_history': caseData.injectionHistory ? 
                `有的，${caseData.injectionHistory}。对了，${caseData.hiddenRisks.find(r => r.revealAfter === 'injection_history')?.clue || ''}` :
                '没有，我是第一次考虑做医美项目。',
            'blood_clotting': `凝血功能方面，${caseData.bloodClotting}。`,
            'expectation': caseData.expectations ? 
                `${caseData.expectations}。对了，顺便说一下，${caseData.hiddenRisks.find(r => r.revealAfter === 'expectation')?.clue || ''}` :
                '就是想改善一下，具体也说不太清楚，你们看着设计吧。',
            'allergy': `过敏史的话，${caseData.allergies}。${caseData.hiddenRisks.find(r => r.revealAfter === 'allergy')?.clue || ''}`,
            'menstrual': caseData.menstrual === '不适用' ? 
                '这个我不太清楚，男士应该不需要问这个吧？' :
                `生理期情况：${caseData.menstrual}。${caseData.hiddenRisks.find(r => r.revealAfter === 'menstrual')?.clue || ''}`,
            'smoke': `吸烟情况：${caseData.smoking}。${caseData.hiddenRisks.find(r => r.revealAfter === 'smoke')?.clue || ''}`,
            'previous_surgery': `之前的手术史：${caseData.previousSurgery}。${caseData.hiddenRisks.find(r => r.revealAfter === 'previous_surgery')?.clue || ''}`
        };
        
        return responseMap[questionId] || '好的，我了解了。';
    },

    getRiskHint: function(revealedRisks) {
        if (revealedRisks.length === 0) {
            return '注意观察顾客对话中的隐藏风险线索...';
        }
        
        const dangerRisks = revealedRisks.filter(r => r.severity === 'danger');
        const warningRisks = revealedRisks.filter(r => r.severity === 'warning');
        
        if (dangerRisks.length > 0) {
            return `⚠️ 发现重要风险：${dangerRisks[0].clue}，需要特别注意！`;
        } else if (warningRisks.length > 0) {
            return `⚠️ 发现风险提示：${warningRisks[0].clue}，请谨慎评估。`;
        } else {
            return `✅ 已发现 ${revealedRisks.length} 条线索，继续深入询问...`;
        }
    },

    checkRiskReveal: function(questionId, caseData) {
        return caseData.hiddenRisks.filter(risk => risk.revealAfter === questionId);
    },

    generateAnalysis: function(caseData, selectedTriage, askedQuestions, revealedRisks, scores) {
        const requiredQuestions = GameData.keyQuestions.filter(q => q.required);
        const missedRequired = requiredQuestions.filter(q => !askedQuestions.includes(q.id));
        
        const correctParts = [];
        const wrongParts = [];
        const missedParts = [];
        
        if (selectedTriage === caseData.correctTriage) {
            correctParts.push(`分诊决策正确：选择${GameData.triagePaths.find(p => p.id === selectedTriage)?.name}是最佳路径。${caseData.triageReason}`);
        } else {
            const correctPath = GameData.triagePaths.find(p => p.id === caseData.correctTriage);
            const selectedPath = GameData.triagePaths.find(p => p.id === selectedTriage);
            wrongParts.push(`分诊决策有待改进：您选择了${selectedPath?.name}，但最佳路径应该是${correctPath?.name}。${caseData.triageReason}`);
        }
        
        askedQuestions.forEach(qId => {
            const question = GameData.keyQuestions.find(q => q.id === qId);
            if (question && question.required) {
                correctParts.push(`正确询问了${question.category}："${question.question}"`);
            }
        });
        
        missedRequired.forEach(qId => {
            const question = GameData.keyQuestions.find(q => q.id === qId);
            if (question) {
                missedParts.push(`漏问了关键问题：${question.category} - "${question.question}"`);
            }
        });
        
        const hiddenRisks = caseData.hiddenRisks;
        hiddenRisks.forEach(risk => {
            const isRevealed = revealedRisks.some(r => r.id === risk.id);
            if (!isRevealed) {
                missedParts.push(`未发现隐藏风险：${risk.clue}`);
            }
        });
        
        const totalScore = scores.triageScore + scores.riskScore + scores.politeScore;
        const maxScore = scores.maxTriageScore + scores.maxRiskScore + scores.maxPoliteScore;
        const percentage = Math.round((totalScore / maxScore) * 100);
        
        let level, color;
        if (percentage >= 90) {
            level = '优秀';
            color = 'success';
        } else if (percentage >= 70) {
            level = '良好';
            color = 'info';
        } else if (percentage >= 60) {
            level = '及格';
            color = 'warning';
        } else {
            level = '需要加强';
            color = 'danger';
        }
        
        return {
            correctParts,
            wrongParts,
            missedParts,
            riskWarning: caseData.standardAnalysis.riskWarning,
            bestPractice: caseData.standardAnalysis.bestPractice,
            totalScore,
            maxScore,
            percentage,
            level,
            color
        };
    },

    saveToWrongAnswers: function(caseData, selectedTriage, askedQuestions, revealedRisks, scores) {
        const wrongAnswer = {
            id: 'wrong_' + Date.now(),
            caseId: caseData.id,
            caseName: caseData.name,
            caseProject: caseData.project,
            caseSubtitle: caseData.subtitle,
            selectedTriage: selectedTriage,
            correctTriage: caseData.correctTriage,
            askedQuestions: askedQuestions,
            revealedRisks: revealedRisks,
            scores: scores,
            timestamp: new Date().toISOString(),
            date: new Date().toLocaleDateString('zh-CN')
        };
        
        const existing = JSON.parse(localStorage.getItem('wrongAnswers') || '[]');
        const isDuplicate = existing.some(w => w.caseId === caseData.id);
        
        if (!isDuplicate) {
            existing.unshift(wrongAnswer);
            localStorage.setItem('wrongAnswers', JSON.stringify(existing));
            return true;
        }
        return false;
    },

    getWrongAnswers: function() {
        return JSON.parse(localStorage.getItem('wrongAnswers') || '[]');
    },

    clearWrongAnswers: function() {
        localStorage.removeItem('wrongAnswers');
    },

    removeFromWrongAnswers: function(wrongId) {
        const existing = JSON.parse(localStorage.getItem('wrongAnswers') || '[]');
        const filtered = existing.filter(w => w.id !== wrongId);
        localStorage.setItem('wrongAnswers', JSON.stringify(filtered));
        return filtered;
    },

    saveScore: function(score) {
        const currentScore = parseInt(localStorage.getItem('totalScore') || '0');
        const newScore = currentScore + score;
        localStorage.setItem('totalScore', newScore.toString());
        return newScore;
    },

    getScore: function() {
        return parseInt(localStorage.getItem('totalScore') || '0');
    },

    saveCompletedCase: function(caseId, score) {
        const completed = JSON.parse(localStorage.getItem('completedCases') || '[]');
        completed.push({
            caseId,
            score,
            timestamp: new Date().toISOString()
        });
        localStorage.setItem('completedCases', JSON.stringify(completed));
        return completed;
    },

    getCompletedCases: function() {
        return JSON.parse(localStorage.getItem('completedCases') || '[]');
    },

    getRankings: function() {
        const userScore = this.getScore();
        const userName = localStorage.getItem('playerName') || '新咨询师';
        
        const allRankings = [
            ...GameData.rankings,
            { name: userName, score: userScore, avatar: '👨‍🎓', isCurrentUser: true }
        ];
        
        return allRankings.sort((a, b) => b.score - a.score).slice(0, 15);
    },

    savePlayerName: function(name) {
        localStorage.setItem('playerName', name);
        GameState.playerName = name;
    },

    getPlayerName: function() {
        return localStorage.getItem('playerName') || '新咨询师';
    },

    shuffleArray: function(array) {
        const shuffled = [...array];
        for (let i = shuffled.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
        }
        return shuffled;
    },

    getRandomCase: function(filter = 'all') {
        let cases = GameData.customerCases;
        if (filter !== 'all') {
            cases = cases.filter(c => c.department === filter);
        }
        return cases[Math.floor(Math.random() * cases.length)];
    },

    getCaseById: function(caseId) {
        return GameData.customerCases.find(c => c.id === caseId);
    },

    getChannelInfo: function(channelId) {
        return GameData.channels.find(c => c.id === channelId);
    },

    getTriagePathInfo: function(triageId) {
        return GameData.triagePaths.find(p => p.id === triageId);
    },

    getQuestionInfo: function(questionId) {
        return GameData.keyQuestions.find(q => q.id === questionId);
    }
};
