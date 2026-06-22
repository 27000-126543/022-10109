const questionImportance = {
        'allergy': {
        name: '药物过敏史',
        importance: '高',
        why: '医美项目涉及麻醉用药、术后用药（如抗生素、局麻药过敏会引起过敏性休克，严重时可危及生命。即使是微创注射也可能发生过敏反应。',
        consequence: '漏问可能导致：术中过敏性休克、术后药物过敏延误治疗'
    },
    'menstrual': {
        name: '生理期',
        importance: '中高',
        why: '生理期女性凝血功能下降，术中出血风险增加，术后肿胀更明显，恢复时间延长，且免疫力下降增加感染概率。',
        consequence: '漏问可能导致：术中出血多、术后淤青肿胀严重、恢复期延长'
    },
    'smoke': {
        name: '吸烟史',
        importance: '中',
        why: '吸烟会收缩血管，减少伤口血供，术后伤口愈合延迟，皮肤坏死风险增加，假体感染率上升3-5倍。',
        consequence: '漏问可能导致：伤口不愈合、皮肤坏死、假体感染、疤痕明显'
    },
    'previous_surgery': {
        name: '既往整形史',
        importance: '中高',
        why: '了解之前的手术方式、植入材料、恢复情况，对于判断本次手术可行性、避免重复操作、预判粘连风险非常重要。',
        consequence: '漏问可能导致：手术方案不当、术中发现意外情况、修复效果不佳'
    },
    'budget': {
        name: '预算范围',
        importance: '必问',
        why: '预算决定方案设计的重要依据，避免推荐超出承受能力的方案导致客诉，也能合理匹配医生时间和资源。',
        consequence: '漏问可能导致：方案超预算、成交率低、客户体验差'
    },
    'injection_history': {
        name: '既往注射史',
        importance: '必问高危',
        why: '之前注射的品牌、时间、部位直接影响本次方案。如有不明品牌注射物，需警惕奥美定等违规产品，需要先取出或检查。',
        consequence: '漏问可能导致：注射物反应、方案冲突、违规产品未及时发现'
    },
    'blood_clotting': {
        name: '凝血功能/抗凝用药',
        importance: '必问高危',
        why: '凝血障碍是手术和注射的绝对/相对禁忌症。服用阿司匹林、华法林、维生素E等都会增加出血风险。',
        consequence: '漏问可能导致：术中大出血、术后血肿、严重淤青持久不消退'
    },
    'expectation': {
        name: '效果期望值',
        importance: '必问',
        why: '了解顾客真实期望，判断是否合理，避免因期望管理不到位产生客诉和纠纷。',
        consequence: '漏问可能导致：效果不满意、医疗纠纷、差评投诉'
    }
};

const contraindicationKnowledge = {
    'nasal_surgery_blood': '鼻综合手术涉及剥离范围广、创伤较大，凝血异常者必须术前检查凝血四项（PT、APTT、血小板计数），维生素E、阿司匹林等需停药1-2周。',
    'lactation_treatment': '哺乳期所有口服氨甲环酸、维A酸类均禁忌，激光治疗需谨慎，尽量推迟到断奶后。',
    'injection_menstrual': '注射类项目虽然微创，但生理期仍建议避开，减少淤青概率增加2倍以上。',
    'diabetes_surgery': '糖尿病患者血糖控制在8.5mmol/L以下方可考虑手术，术前需内分泌科会诊。',
    'heart_treatment': '心脏病患者任何有创操作需心电图检查，必要时心内科会诊评估。',
    'smoking_surgery': '吸烟者术前必须戒烟至少2周，术后继续戒烟1个月，否则皮瓣坏死风险极高。',
    'scar_injection': '疤痕增生体质注射后针眼部位可能出现疤痕疙瘩，需提前告知并评估。',
    'weightloss_drugs': '含有西布曲明等违禁成分的减肥药与麻醉药相互作用增加心脏风险，需停药至少1个月。'
};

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
            return { score: 20, maxScore: 40, isCorrect: false, isPartial: true };
        }
        
        return { score: 0, maxScore: 40, isCorrect: false, isPartial: false };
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
        
        const dangerRisks = caseData.hiddenRisks.filter(r => r.severity === 'danger');
        const revealedDanger = dangerRisks.filter(r => 
            revealedRisks.some(rr => rr.id === r.id)
        );
        const missedDangerCount = dangerRisks.length - revealedDanger.length;
        
        return { 
            score: Math.min(riskScore, maxRiskScore), 
            maxScore: maxRiskScore,
            revealedCount,
            totalRisks,
            missedDangerCount: missedDangerCount,
            totalDangerCount: dangerRisks.length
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
        const allQuestions = GameData.keyQuestions;
        const missedRequired = requiredQuestions.filter(q => !askedQuestions.includes(q.id));
        const missedOptional = allQuestions.filter(q => !q.required && !askedQuestions.includes(q.id));
        
        const teacherReview = {
            praise: [],
            warn: [],
            knowledge: [],
            flow: []
        };
        
        const correctParts = [];
        const wrongParts = [];
        const missedParts = [];
        const contraindicationLessons = [];
        
        if (selectedTriage === caseData.correctTriage) {
            const pathName = GameData.triagePaths.find(p => p.id === selectedTriage)?.name;
            correctParts.push(`✅ <strong>分诊决策正确：</strong>选择「${pathName}」是最佳路径`);
            teacherReview.praise.push(`分诊判断准确，选择了${pathName}，说明你理解了术前评估的重要性。`);
        } else {
            const correctPath = GameData.triagePaths.find(p => p.id === caseData.correctTriage);
            const selectedPath = GameData.triagePaths.find(p => p.id === selectedTriage);
            const triageScoreResult = this.calculateTriageScore(selectedTriage, caseData.correctTriage);
            
            if (triageScoreResult.isPartial) {
                wrongParts.push(`⚠️ <strong>分诊决策可优化：</strong>你选择了「${selectedPath?.name}」，最佳路径是「${correctPath?.name}」，虽然相关但顺序应调整`);
                teacherReview.warn.push(`分诊思路方向对了，但流程顺序需要调整。${caseData.triageReason}`);
            } else {
                wrongParts.push(`❌ <strong>分诊决策错误：</strong>你选择了「${selectedPath?.name}」，正确应该是「${correctPath?.name}」`);
                teacherReview.warn.push(`分诊判断需要加强。${caseData.triageReason}`);
            }
        }
        
        askedQuestions.forEach(qId => {
            const question = GameData.keyQuestions.find(q => q.id === qId);
            if (question) {
                correctParts.push(`✅ 询问了「${question.category}」`);
                if (question.required) {
                    teacherReview.praise.push(`正确询问了必问项「${question.category}」，这是基础流程意识。`);
                }
            }
        });
        
        missedRequired.forEach(qId => {
            const question = GameData.keyQuestions.find(q => q.id === qId);
            if (question) {
                missedParts.push(`❌ <strong>漏问必问项：</strong>${question.category}`);
                teacherReview.warn.push(`必须要问的「${question.category}」漏掉了！这是标准流程中的强制环节。`);
                
                const importance = questionImportance[qId];
                if (importance) {
                    contraindicationLessons.push({
                        title: `📚 漏项精讲：${importance.name}为什么必须问？`,
                        importance: importance.importance,
                        why: importance.why,
                        consequence: importance.consequence
                    });
                }
            }
        });
        
        missedOptional.forEach(qId => {
            const question = GameData.keyQuestions.find(q => q.id === qId);
            if (question) {
                missedParts.push(`⚠️ 建议补充询问：${question.category}`);
                
                const importance = questionImportance[qId];
                if (importance) {
                    const isRelevant = this.isQuestionRelevantToCase(qId, caseData);
                    if (isRelevant) {
                        teacherReview.warn.push(`建议补充的「${question.category}」没问，这个案例其实是需要问的。`);
                        contraindicationLessons.push({
                            title: `📚 补充知识：${importance.name}的重要性`,
                            importance: importance.importance,
                            why: importance.why,
                            consequence: importance.consequence
                        });
                    }
                }
            }
        });
        
        const hiddenRisks = caseData.hiddenRisks;
        let dangerMissed = 0;
        let warningMissed = 0;
        
        hiddenRisks.forEach(risk => {
            const isRevealed = revealedRisks.some(r => r.id === risk.id);
            if (!isRevealed) {
                missedParts.push(`🔍 <strong>未发现隐藏风险：</strong>${risk.clue}`);
                
                if (risk.severity === 'danger') {
                    dangerMissed++;
                    teacherReview.warn.push(`高风险项「${risk.clue}」没有发现！这直接关系到手术安全，需要更敏锐的风险嗅觉。`);
                } else {
                    warningMissed++;
                    teacherReview.warn.push(`中风险项「${risk.clue}」未被识别。`);
                }
            } else {
                correctParts.push(`✅ 发现了风险线索：${risk.clue}`);
                teacherReview.praise.push(`成功识别了${risk.severity === 'danger' ? '高' : '中'}风险「${risk.clue}」，风险意识不错。`);
            }
        });
        
        const relevantContraindications = this.getRelevantContraindications(caseData);
        relevantContraindications.forEach(ci => {
            teacherReview.knowledge.push(ci);
        });
        
        const allAskedCount = askedQuestions.length;
        const requiredAskedCount = requiredQuestions.filter(q => askedQuestions.includes(q.id)).length;
        
        teacherReview.flow.push(`本次共询问了 <strong>${allAskedCount}</strong> 个问题，其中必问项 <strong>${requiredAskedCount}/${requiredQuestions.length}</strong>。`);
        
        if (requiredAskedCount === requiredQuestions.length) {
            teacherReview.flow.push('流程完整性很好，所有必问项都完成了。');
        } else {
            teacherReview.flow.push(`流程缺了 <strong>${requiredQuestions.length - requiredAskedCount}</strong> 个必问环节，下次要记住完整走完全部必问项。`);
        }
        
        if (allAskedCount >= 6) {
            teacherReview.flow.push('追问意识不错，问得比较深入全面。');
        } else if (allAskedCount === 4) {
            teacherReview.flow.push('只问了4个必问题就分诊，建议多问几个补充问题了解更全面的信息。');
        }
        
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
        
        const isWrongCase = this.shouldBeWrongCase(selectedTriage, caseData.correctTriage, scores.riskScore, scores.maxRiskScore);
        
        const weakPoints = [];
        const pitfallGuide = [];
        
        if (selectedTriage !== caseData.correctTriage) {
            weakPoints.push({ text: '分诊决策', type: 'triage' });
            pitfallGuide.push('⚠️ 下次分诊前先问完所有必问项，再根据风险等级判断是否需要预检。不要急于分诊！');
        }
        
        const requiredQ = GameData.keyQuestions.filter(q => q.required);
        const missedRequiredCount = requiredQ.filter(q => !askedQuestions.includes(q.id)).length;
        if (missedRequiredCount > 0) {
            weakPoints.push({ text: '流程完整性', type: 'flow' });
            pitfallGuide.push('🔴 记住：4个必问项是铁律，必须一个个问完，哪怕顾客说"不用那么麻烦"也要坚持。');
        }
        
        const dangerMissedCount = caseData.hiddenRisks.filter(r => r.severity === 'danger').length - revealedRisks.filter(r => r.severity === 'danger').length;
        if (dangerMissedCount > 0) {
            weakPoints.push({ text: '高风险识别', type: 'risk' });
            pitfallGuide.push('🚨 高风险项（出血、哺乳期、心脏病等）直接关系到手术安全，一定要问清楚并记录。');
        }
        
        const warningMissedCount = caseData.hiddenRisks.filter(r => r.severity === 'warning').length - revealedRisks.filter(r => r.severity === 'warning').length;
        if (warningMissedCount > 1) {
            weakPoints.push({ text: '中风险意识', type: 'risk' });
            pitfallGuide.push('🟡 中风险项虽然不一定马上出问题，但会影响术后恢复，也要完整收集。');
        }
        
        if (askedQuestions.length <= 4) {
            weakPoints.push({ text: '追问深度', type: 'depth' });
            pitfallGuide.push('💡 只问4个必问题是不够的，补充问题能帮你发现更多隐藏信息，避免踩坑。');
        }
        
        if (weakPoints.length === 0) {
            weakPoints.push({ text: '表现优秀', type: 'excellent' });
            pitfallGuide.push('🎉 本次表现很好，继续保持完整的流程和风险敏感性。');
        }
        
        const suggestedQuestionOrder = this.getSuggestedQuestionOrder(caseData, askedQuestions);
        
        return {
            correctParts,
            wrongParts,
            missedParts,
            teacherReview,
            contraindicationLessons,
            riskWarning: caseData.standardAnalysis.riskWarning,
            bestPractice: caseData.standardAnalysis.bestPractice,
            totalScore,
            maxScore,
            percentage,
            level,
            color,
            dangerMissed,
            warningMissed,
            isWrongCase,
            weakPoints,
            suggestedQuestionOrder,
            pitfallGuide
        };
    },
    
    getSuggestedQuestionOrder: function(caseData, askedQuestions) {
        const required = GameData.keyQuestions.filter(q => q.required);
        const optional = GameData.keyQuestions.filter(q => !q.required);
        
        const ordered = [];
        
        required.forEach((q, idx) => {
            const asked = askedQuestions.includes(q.id);
            ordered.push({
                id: q.id,
                category: q.category,
                order: idx + 1,
                asked: asked,
                isRequired: true
            });
        });
        
        const relevantOptional = optional.filter(q => this.isQuestionRelevantToCase(q.id, caseData));
        relevantOptional.forEach((q, idx) => {
            const asked = askedQuestions.includes(q.id);
            ordered.push({
                id: q.id,
                category: q.category,
                order: required.length + idx + 1,
                asked: asked,
                isRequired: false
            });
        });
        
        return ordered;
    },
    
    findSimilarCases: function(currentCase) {
        const allCases = GameData.customerCases;
        const similar = [];
        
        allCases.forEach(c => {
            if (c.id === currentCase.id) return;
            
            let similarity = 0;
            let diffTypes = [];
            
            if (c.department === currentCase.department) {
                similarity += 30;
            } else {
                diffTypes.push('department');
            }
            
            if (c.hiddenRisks.length > 0 && currentCase.hiddenRisks.length > 0) {
                similarity += 20;
            }
            
            if (c.correctTriage !== currentCase.correctTriage) {
                diffTypes.push('triage');
                if ((c.correctTriage === 'nurse' && currentCase.correctTriage !== 'nurse') ||
                    (c.correctTriage !== 'nurse' && currentCase.correctTriage === 'nurse')) {
                    similarity += 30;
                }
                if ((c.correctTriage === 'senior' && currentCase.correctTriage !== 'senior') ||
                    (c.correctTriage !== 'senior' && currentCase.correctTriage === 'senior')) {
                    similarity += 20;
                }
            }
            
            const currDangerCount = currentCase.hiddenRisks.filter(r => r.severity === 'danger').length;
            const cDangerCount = c.hiddenRisks.filter(r => r.severity === 'danger').length;
            if (currDangerCount !== cDangerCount) {
                diffTypes.push('risk');
            }
            
            if (similarity >= 30) {
                similar.push({
                    ...c,
                    similarity: similarity,
                    diffTypes: diffTypes
                });
            }
        });
        
        return similar.sort((a, b) => b.similarity - a.similarity).slice(0, 5);
    },
    
    getDeptName: function(deptId) {
        const deptMap = {
            'plastic': '整形外科',
            'dermatology': '皮肤科',
            'injection': '注射科',
            'consultant': '咨询师'
        };
        return deptMap[deptId] || deptId;
    },
    
    getLearningRoadmap: function() {
        const wrongAnswers = this.getWrongAnswers();
        if (wrongAnswers.length === 0) return null;
        
        const categories = {
            triage: { label: '分诊决策', icon: '🎯', items: [], improved: 0, total: 0 },
            risk: { label: '风险识别', icon: '⚠️', items: [], improved: 0, total: 0 },
            depth: { label: '追问完整度', icon: '📝', items: [], improved: 0, total: 0 }
        };
        
        wrongAnswers.forEach(w => {
            const isTriageError = w.errorType === 'triage_error';
            const riskPct = Math.round((w.scores.riskScore / w.scores.maxRiskScore) * 100);
            const askedCount = w.askedQuestions ? w.askedQuestions.length : 0;
            
            if (isTriageError) {
                categories.triage.items.push(w);
                categories.triage.total++;
            }
            if (riskPct < 50 || (w.dangerMissed || 0) > 0) {
                categories.risk.items.push(w);
                categories.risk.total++;
            }
            if (askedCount <= 4) {
                categories.depth.items.push(w);
                categories.depth.total++;
            }
        });
        
        const completed = this.getCompletedCases();
        wrongAnswers.forEach(w => {
            const laterAttempts = completed.filter(c => 
                c.caseId === w.caseId && 
                new Date(c.timestamp) > new Date(w.timestamp)
            );
            if (laterAttempts.length > 0) {
                const latestScore = laterAttempts[0].score;
                const wrongTotal = w.scores.triageScore + w.scores.riskScore + w.scores.politeScore;
                const maxScore = w.scores.maxTriageScore + w.scores.maxRiskScore + w.scores.maxPoliteScore;
                if (latestScore > wrongTotal) {
                    w._improved = true;
                    w._improvedScore = latestScore;
                    if (w.errorType === 'triage_error') categories.triage.improved++;
                    categories.risk.improved++;
                    categories.depth.improved++;
                }
            }
        });
        
        return categories;
    },
    
    isQuestionRelevantToCase: function(questionId, caseData) {
        const relevantMap = {
            'allergy': true,
            'menstrual': caseData.age > 12 && caseData.age < 55 && caseData.menstrual !== '不适用',
            'smoke': caseData.department === 'plastic',
            'previous_surgery': caseData.department === 'plastic' || caseData.hiddenRisks.some(r => r.type === 'history')
        };
        return relevantMap[questionId] !== false;
    },
    
    getRelevantContraindications: function(caseData) {
        const lessons = [];
        
        if (caseData.department === 'plastic') {
            lessons.push(contraindicationKnowledge.nasal_surgery_blood);
        }
        
        caseData.hiddenRisks.forEach(risk => {
            if (risk.type === 'health') {
                if (risk.clue.includes('哺乳')) {
                    lessons.push(contraindicationKnowledge.lactation_treatment);
                }
                if (risk.clue.includes('例假') || risk.clue.includes('生理期')) {
                    lessons.push(contraindicationKnowledge.injection_menstrual);
                }
                if (risk.clue.includes('糖尿病')) {
                    lessons.push(contraindicationKnowledge.diabetes_surgery);
                }
                if (risk.clue.includes('心脏')) {
                    lessons.push(contraindicationKnowledge.heart_treatment);
                }
                if (risk.clue.includes('吸烟') || risk.clue.includes('烟')) {
                    lessons.push(contraindicationKnowledge.smoking_surgery);
                }
                if (risk.clue.includes('减肥药')) {
                    lessons.push(contraindicationKnowledge.weightloss_drugs);
                }
            }
            if (risk.type === 'contraindication' && risk.clue.includes('疤痕')) {
                lessons.push(contraindicationKnowledge.scar_injection);
            }
        });
        
        return [...new Set(lessons)];
    },
    
    shouldBeWrongCase: function(selectedTriage, correctTriage, riskScore, maxRiskScore) {
        if (selectedTriage !== correctTriage) {
            return true;
        }
        
        const riskPercentage = (riskScore / maxRiskScore) * 100;
        if (riskPercentage < 50) {
            return true;
        }
        
        return false;
    },

    saveToWrongAnswers: function(caseData, selectedTriage, askedQuestions, revealedRisks, scores, isWrongCase, analysis) {
        if (!isWrongCase) {
            return false;
        }
        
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
            dangerMissed: analysis?.dangerMissed || 0,
            warningMissed: analysis?.warningMissed || 0,
            errorType: selectedTriage !== caseData.correctTriage ? 'triage_error' : 'risk_miss',
            timestamp: new Date().toISOString(),
            date: new Date().toLocaleDateString('zh-CN')
        };
        
        const existing = JSON.parse(localStorage.getItem('wrongAnswers') || '[]');
        const existingIndex = existing.findIndex(w => w.caseId === caseData.id);
        
        if (existingIndex >= 0) {
            existing[existingIndex] = wrongAnswer;
        } else {
            existing.unshift(wrongAnswer);
        }
        
        localStorage.setItem('wrongAnswers', JSON.stringify(existing));
        return true;
    },

    autoSaveWrongCase: function(caseData, selectedTriage, askedQuestions, revealedRisks, scores, analysis) {
        if (analysis.isWrongCase) {
            return this.saveToWrongAnswers(caseData, selectedTriage, askedQuestions, revealedRisks, scores, true, analysis);
        }
        
        const existing = JSON.parse(localStorage.getItem('wrongAnswers') || '[]');
        const existingIdx = existing.findIndex(w => w.caseId === caseData.id);
        if (existingIdx >= 0) {
            existing.splice(existingIdx, 1);
            localStorage.setItem('wrongAnswers', JSON.stringify(existing));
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
        const beforeRank = this.getMyRanking();
        localStorage.setItem('beforeRank', beforeRank.toString());
        
        const currentScore = parseInt(localStorage.getItem('totalScore') || '0');
        const newScore = currentScore + score;
        localStorage.setItem('totalScore', newScore.toString());
        
        const afterRank = this.getMyRanking();
        localStorage.setItem('lastRank', afterRank.toString());
        
        const rankChange = beforeRank - afterRank;
        localStorage.setItem('lastRankChange', rankChange.toString());
        
        return newScore;
    },
    
    getBeforeRank: function() {
        return parseInt(localStorage.getItem('beforeRank') || '0');
    },
    
    getLastRankChange: function() {
        return parseInt(localStorage.getItem('lastRankChange') || '0');
    },
    
    saveLastSessionRank: function(beforeRank, afterRank, score) {
        const sessionRecord = {
            beforeRank: beforeRank,
            afterRank: afterRank,
            rankChange: beforeRank - afterRank,
            score: score,
            timestamp: new Date().toISOString(),
            date: new Date().toLocaleDateString('zh-CN')
        };
        
        localStorage.setItem('lastSessionRank', JSON.stringify(sessionRecord));
        
        const history = JSON.parse(localStorage.getItem('rankHistory') || '[]');
        history.unshift(sessionRecord);
        localStorage.setItem('rankHistory', JSON.stringify(history.slice(0, 20)));
        
        return sessionRecord;
    },
    
    getLastSessionRank: function() {
        const data = localStorage.getItem('lastSessionRank');
        return data ? JSON.parse(data) : null;
    },
    
    getRankHistory: function() {
        return JSON.parse(localStorage.getItem('rankHistory') || '[]');
    },

    getScore: function() {
        return parseInt(localStorage.getItem('totalScore') || '0');
    },

    getLastScore: function() {
        return parseInt(localStorage.getItem('lastScore') || '0');
    },

    saveLastScore: function(score) {
        localStorage.setItem('lastScore', score.toString());
    },

    saveCompletedCase: function(caseId, score, caseData, analysis, selectedTriage) {
        const beforeRank = this.getBeforeRank();
        const afterRank = this.getMyRanking();
        
        const completed = JSON.parse(localStorage.getItem('completedCases') || '[]');
        const caseRecord = {
            caseId,
            caseName: caseData?.name || '',
            caseProject: caseData?.project || '',
            caseSubtitle: caseData?.subtitle || '',
            score,
            timestamp: new Date().toISOString(),
            date: new Date().toLocaleDateString('zh-CN'),
            beforeRank: beforeRank,
            afterRank: afterRank,
            rankChange: beforeRank - afterRank,
            isWrongCase: analysis?.isWrongCase || false,
            triageCorrect: selectedTriage === caseData?.correctTriage,
            totalScore: analysis?.totalScore || score,
            maxScore: analysis?.maxScore || 100,
            weakPoints: analysis?.weakPoints || [],
            dangerMissed: analysis?.dangerMissed || 0,
            warningMissed: analysis?.warningMissed || 0,
            askedCount: analysis?.suggestedQuestionOrder?.filter(q => q.asked).length || 0
        };
        completed.unshift(caseRecord);
        
        const recent = completed.slice(0, 10);
        localStorage.setItem('completedCases', JSON.stringify(completed));
        localStorage.setItem('recentScores', JSON.stringify(recent));
        
        this.saveLastScore(score);
        this.saveLastSessionRank(beforeRank, afterRank, score);
        this.saveGrowthRecord(caseId, caseData, analysis, selectedTriage, score);
        
        return completed;
    },
    
    saveGrowthRecord: function(caseId, caseData, analysis, selectedTriage, score) {
        const growthRecords = JSON.parse(localStorage.getItem('growthRecords') || '{}');
        
        const triageCorrect = selectedTriage === caseData?.correctTriage;
        const riskPct = analysis ? Math.round((analysis.totalScore / analysis.maxScore) * 100) : 0;
        const riskOk = analysis ? (analysis.dangerMissed === 0) : true;
        const askedCount = analysis?.suggestedQuestionOrder?.filter(q => q.asked).length || 0;
        const depthOk = askedCount >= 6;
        
        if (!growthRecords[caseId]) {
            growthRecords[caseId] = {
                caseId,
                caseName: caseData?.name || '',
                caseProject: caseData?.project || '',
                caseSubtitle: caseData?.subtitle || '',
                createdAt: new Date().toISOString(),
                weakPointHistory: {
                    triage: [],
                    risk: [],
                    depth: []
                }
            };
        }
        
        const rec = growthRecords[caseId];
        
        const timestamp = new Date().toISOString();
        const date = new Date().toLocaleDateString('zh-CN');
        
        if (!triageCorrect) {
            rec.weakPointHistory.triage.push({
                timestamp, date,
                score,
                selectedTriage,
                correctTriage: caseData?.correctTriage,
                improved: false
            });
        } else if (rec.weakPointHistory.triage.length > 0) {
            const last = rec.weakPointHistory.triage[rec.weakPointHistory.triage.length - 1];
            if (!last.improved) {
                last.improved = true;
                last.improvedAt = timestamp;
                last.improvedScore = score;
            }
        }
        
        if (!riskOk || (analysis && analysis.dangerMissed > 0)) {
            rec.weakPointHistory.risk.push({
                timestamp, date,
                score,
                dangerMissed: analysis?.dangerMissed || 0,
                warningMissed: analysis?.warningMissed || 0,
                improved: false
            });
        } else if (rec.weakPointHistory.risk.length > 0) {
            const last = rec.weakPointHistory.risk[rec.weakPointHistory.risk.length - 1];
            if (!last.improved) {
                last.improved = true;
                last.improvedAt = timestamp;
                last.improvedScore = score;
            }
        }
        
        if (!depthOk) {
            rec.weakPointHistory.depth.push({
                timestamp, date,
                score,
                askedCount,
                improved: false
            });
        } else if (rec.weakPointHistory.depth.length > 0) {
            const last = rec.weakPointHistory.depth[rec.weakPointHistory.depth.length - 1];
            if (!last.improved) {
                last.improved = true;
                last.improvedAt = timestamp;
                last.improvedScore = score;
            }
        }
        
        growthRecords[caseId] = rec;
        localStorage.setItem('growthRecords', JSON.stringify(growthRecords));
        return growthRecords;
    },
    
    getGrowthRecords: function() {
        return JSON.parse(localStorage.getItem('growthRecords') || '{}');
    },
    
    getLearningRoadmap: function() {
        const growthRecords = this.getGrowthRecords();
        const categories = {
            triage: { label: '分诊决策', icon: '🎯', items: [], improved: 0, total: 0 },
            risk: { label: '风险识别', icon: '⚠️', items: [], improved: 0, total: 0 },
            depth: { label: '追问完整度', icon: '📝', items: [], improved: 0, total: 0 }
        };
        
        Object.values(growthRecords).forEach(rec => {
            ['triage', 'risk', 'depth'].forEach(type => {
                const history = rec.weakPointHistory[type];
                if (history.length > 0) {
                    categories[type].total++;
                    const lastAttempt = history[history.length - 1];
                    const isImproved = lastAttempt.improved === true;
                    if (isImproved) categories[type].improved++;
                    categories[type].items.push({
                        caseId: rec.caseId,
                        caseName: rec.caseName,
                        caseProject: rec.caseProject,
                        firstWrong: history[0]?.date || '',
                        lastPractice: lastAttempt?.date || '',
                        improved: isImproved,
                        improvedScore: lastAttempt?.improvedScore || 0,
                        originalScore: history[0]?.score || 0
                    });
                }
            });
        });
        
        return categories;
    },

    getCompletedCases: function() {
        return JSON.parse(localStorage.getItem('completedCases') || '[]');
    },

    getRecentScores: function() {
        return JSON.parse(localStorage.getItem('recentScores') || '[]');
    },

    getMyRanking: function() {
        const userScore = this.getScore();
        const userName = localStorage.getItem('playerName') || '新咨询师';
        
        const allRankings = [
            ...GameData.rankings,
            { name: userName, score: userScore }
        ];
        
        const sorted = allRankings.sort((a, b) => b.score - a.score);
        const myIndex = sorted.findIndex(r => r.name === userName);
        return myIndex + 1;
    },

    getLastRank: function() {
        return parseInt(localStorage.getItem('lastRank') || '0');
    },

    getRankChange: function() {
        const currentRank = this.getMyRanking();
        const lastRank = this.getLastRank();
        if (lastRank === 0) return 0;
        return lastRank - currentRank;
    },

    getRankings: function() {
        const userScore = this.getScore();
        const lastScore = this.getLastScore();
        const userName = localStorage.getItem('playerName') || '新咨询师';
        const recentScores = this.getRecentScores();
        const lastSession = this.getLastSessionRank();
        const rankHistory = this.getRankHistory();
        
        const allRankings = [
            ...GameData.rankings.map(r => ({
                ...r,
                recentScore: r.score > 9000 ? Math.floor(Math.random() * 30) + 80 : 0
            })),
            { 
                name: userName, 
                score: userScore, 
                avatar: '👨‍🎓', 
                isCurrentUser: true,
                recentScore: lastScore
            }
        ];
        
        const sorted = allRankings.sort((a, b) => b.score - a.score).slice(0, 15);
        
        const myRank = sorted.findIndex(r => r.isCurrentUser) + 1;
        const lastRank = this.getLastRank();
        let rankChange = 0;
        if (lastRank > 0) {
            rankChange = lastRank - myRank;
        }
        
        return {
            rankings: sorted,
            myRank: myRank,
            lastRank: lastRank,
            rankChange: rankChange,
            lastScore: lastScore,
            totalScore: userScore,
            completedCount: this.getCompletedCases().length,
            recentScores: recentScores.slice(0, 5),
            lastSession: lastSession,
            rankHistory: rankHistory.slice(0, 10),
            beforeRank: this.getBeforeRank()
        };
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
