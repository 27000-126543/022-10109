const GameData = {
    channels: [
        { id: 'online', name: '网络咨询', icon: '💻' },
        { id: 'wechat', name: '微信预约', icon: '💬' },
        { id: 'phone', name: '电话预约', icon: '📞' },
        { id: 'referral', name: '老客推荐', icon: '👥' },
        { id: 'walkin', name: '自然到店', icon: '🚶' },
        { id: 'ad', name: '广告投放', icon: '📢' }
    ],

    triagePaths: [
        {
            id: 'nurse',
            name: '护士预检',
            icon: '👩‍⚕️',
            description: '先由护士进行基础检查、生命体征测量、术前常规化验',
            when: '顾客有手术意向、需要术前评估、或存在健康风险因素时'
        },
        {
            id: 'plastic',
            name: '整形外科医生',
            icon: '👨‍⚕️',
            description: '整形外科专家面诊，评估手术可行性和方案设计',
            when: '顾客明确需求整形手术，且已完成基础检查'
        },
        {
            id: 'dermatology',
            name: '皮肤科医生',
            icon: '👩‍🔬',
            description: '皮肤科专家面诊，处理皮肤问题、激光美容等',
            when: '顾客需求皮肤美容、祛斑、祛痘、激光治疗等'
        },
        {
            id: 'injection',
            name: '注射科医生',
            icon: '💉',
            description: '注射美容专家，负责玻尿酸、肉毒素等注射项目',
            when: '顾客需求微整形注射、填充、除皱等'
        },
        {
            id: 'consultant',
            name: '资深咨询师',
            icon: '👩‍💼',
            description: '由资深咨询师进一步沟通需求、制定整体方案',
            when: '顾客需求不明确、需要多项目联合设计、或高净值客户'
        }
    ],

    keyQuestions: [
        {
            id: 'budget',
            question: '请问您这次的预算大概是多少呢？',
            polite: true,
            required: true,
            category: '预算'
        },
        {
            id: 'injection_history',
            question: '请问您之前有没有做过注射类的项目呢？比如玻尿酸、肉毒素等？',
            polite: true,
            required: true,
            category: '既往史'
        },
        {
            id: 'blood_clotting',
            question: '请问您有没有凝血功能方面的问题，或者近期在服用抗凝药物呢？',
            polite: true,
            required: true,
            category: '禁忌症'
        },
        {
            id: 'expectation',
            question: '请问您对术后效果有什么具体的期待吗？比如想要什么样的鼻型？',
            polite: true,
            required: true,
            category: '期望值'
        },
        {
            id: 'allergy',
            question: '请问您有没有药物过敏史或者是过敏体质呢？',
            polite: true,
            required: false,
            category: '禁忌症'
        },
        {
            id: 'menstrual',
            question: '请问您现在是在生理期吗？',
            polite: true,
            required: false,
            category: '禁忌症'
        },
        {
            id: 'smoke',
            question: '请问您有吸烟的习惯吗？如果有的话每天大概多少支？',
            polite: true,
            required: false,
            category: '禁忌症'
        },
        {
            id: 'previous_surgery',
            question: '请问您之前有没有做过其他的整形手术呢？',
            polite: true,
            required: false,
            category: '既往史'
        }
    ],

    customerCases: [
        {
            id: 'case001',
            name: '张小姐',
            age: 28,
            avatar: '👩',
            department: 'plastic',
            project: '鼻综合',
            subtitle: '首次咨询鼻综合',
            description: '希望改善鼻梁低平、鼻头圆钝的问题，想要自然款网红鼻',
            channel: 'online',
            tags: ['初次咨询', '鼻综合', '高期望值'],
            hiddenRisks: [
                { id: 'risk1', clue: '最近有点感冒，一直在吃药', type: 'health', severity: 'warning', revealAfter: 'injection_history' },
                { id: 'risk2', clue: '半年前打过玻尿酸隆鼻', type: 'injection_history', severity: 'info', revealAfter: 'injection_history' },
                { id: 'risk3', clue: '凝血功能不太好，上次体检医生说的', type: 'contraindication', severity: 'danger', revealAfter: 'blood_clotting' }
            ],
            budget: '3-5万',
            expectations: '想要自然又挺翘的鼻子，类似迪丽热巴那种，但不要太夸张',
            injectionHistory: '半年前在工作室注射过玻尿酸隆鼻，品牌不清楚',
            bloodClotting: '有轻度凝血功能障碍，长期服用维生素E',
            allergies: '对青霉素过敏',
            menstrual: '否，不在生理期',
            smoking: '不吸烟',
            previousSurgery: '无其他整形手术史',
            correctTriage: 'nurse',
            triageReason: '顾客有明确的鼻综合手术意向，且存在凝血功能障碍的重要风险，必须先由护士进行全面的术前检查和评估，包括血常规、凝血功能检查等，确认是否适合手术。直接见医生可能忽略重要禁忌症。',
            openingMessage: '你好，我想咨询一下鼻综合手术。我的鼻子有点塌，鼻头也圆钝，想改善一下。',
            standardAnalysis: {
                correct: [
                    '先护士预检是正确的，因为顾客有凝血功能问题',
                    '询问了预算，便于推荐合适的方案',
                    '确认了既往注射史，避免手术风险',
                    '了解了期待效果，便于和医生沟通'
                ],
                wrong: [],
                missed: [
                    '未询问药物过敏史',
                    '未确认近期感冒情况对手术的影响'
                ],
                riskWarning: '⚠️ 重要风险提示：顾客凝血功能障碍是鼻综合手术的相对禁忌症，术前必须做详细的血液检查，由麻醉师评估手术风险。近期感冒也会增加麻醉风险。',
                bestPractice: '标准流程：接待→了解诉求→询问关键病史（过敏、凝血、用药）→护士预检（常规检查）→医生面诊→方案设计'
            }
        },
        {
            id: 'case002',
            name: '李女士',
            age: 35,
            avatar: '👩‍🦰',
            department: 'dermatology',
            project: '祛斑治疗',
            subtitle: '面部黄褐斑咨询',
            description: '产后出现面部黄褐斑，试过多种护肤品无效，希望通过医美改善',
            channel: 'referral',
            tags: ['产后妈妈', '黄褐斑', '皮肤问题'],
            hiddenRisks: [
                { id: 'risk1', clue: '现在还在哺乳期，宝宝6个月', type: 'health', severity: 'danger', revealAfter: 'expectation' },
                { id: 'risk2', clue: '之前在美容院做过祛斑，反而更严重了', type: 'history', severity: 'warning', revealAfter: 'previous_surgery' }
            ],
            budget: '1-2万',
            expectations: '希望斑点能完全去掉，皮肤变得白皙细腻',
            injectionHistory: '无注射史',
            bloodClotting: '正常',
            allergies: '对化妆品中的某些成分过敏',
            menstrual: '正常',
            smoking: '不吸烟',
            previousSurgery: '3年前做过双眼皮手术',
            correctTriage: 'dermatology',
            triageReason: '顾客主要诉求是皮肤祛斑问题，但处于哺乳期这一特殊时期，应由皮肤科医生先进行评估，判断哪些治疗在哺乳期是安全的，避免不当治疗对母婴造成影响。',
            openingMessage: '医生你好，我生完孩子后脸上长了好多斑，用了好多护肤品都没用，想看看有什么办法能去掉。',
            standardAnalysis: {
                correct: [
                    '选择皮肤科医生是正确的，主要是皮肤问题',
                    '了解了之前的治疗史，避免重复错误'
                ],
                wrong: [],
                missed: [
                    '未重点确认哺乳期这一关键信息',
                    '未询问具体的过敏成分'
                ],
                riskWarning: '⚠️ 重要风险提示：哺乳期是很多医美治疗的绝对禁忌症，包括大部分口服药和一些激光治疗。必须先确认哺乳情况，再制定安全的治疗方案。',
                bestPractice: '皮肤咨询标准流程：了解皮肤问题→询问治疗史→确认特殊时期（怀孕/哺乳）→皮肤检测→医生面诊→制定分阶段治疗方案'
            }
        },
        {
            id: 'case003',
            name: '王小姐',
            age: 25,
            avatar: '👩‍🦱',
            department: 'injection',
            project: '瘦脸针+下巴填充',
            subtitle: '微整形注射咨询',
            description: '想要打瘦脸针和填充下巴，改善脸型，希望当天就能做',
            channel: 'wechat',
            tags: ['年轻女孩', '微整形', '想当天治疗'],
            hiddenRisks: [
                { id: 'risk1', clue: '正好这两天来例假了，有点不舒服', type: 'health', severity: 'warning', revealAfter: 'menstrual' },
                { id: 'risk2', clue: '之前吃过减肥药，最近才停', type: 'health', severity: 'danger', revealAfter: 'blood_clotting' },
                { id: 'risk3', clue: '是疤痕体质，受伤后容易留疤', type: 'contraindication', severity: 'warning', revealAfter: 'allergy' }
            ],
            budget: '5千-1万',
            expectations: '想要瓜子脸，下巴尖一点，自然款就行',
            injectionHistory: '一年前打过一次瘦脸针，效果还可以',
            bloodClotting: '正常，但近期服用过减肥药（含西布曲明成分）',
            allergies: '对海鲜过敏',
            menstrual: '是，正处于生理期第2天',
            smoking: '不吸烟',
            previousSurgery: '无手术史',
            correctTriage: 'nurse',
            triageReason: '顾客虽然是注射类项目，但存在多个风险因素：生理期、近期服用减肥药（含违禁成分）、疤痕体质。需要先由护士进行基础检查，测量血压心率，确认身体状况是否适合当天注射。',
            openingMessage: '您好，我想打个瘦脸针和玻尿酸垫下巴，今天能做吗？我比较急。',
            standardAnalysis: {
                correct: [
                    '先护士预检是正确的，存在多个风险因素需要评估',
                    '确认了生理期，避免增加出血风险',
                    '了解了既往注射史，便于判断剂量'
                ],
                wrong: [],
                missed: [
                    '未详细询问减肥药的具体成分和停药时间',
                    '未确认疤痕体质的具体表现'
                ],
                riskWarning: '⚠️ 重要风险提示：某些减肥药含有影响凝血的成分，与注射同时进行可能增加出血和淤青风险。生理期注射也会增加出血概率。疤痕体质需要评估注射后是否会出现疤痕增生。',
                bestPractice: '注射咨询标准流程：了解注射需求→询问禁忌症（怀孕/哺乳/药物/过敏）→护士预检（生命体征）→医生面诊→确认治疗方案→签署知情同意书→治疗'
            }
        },
        {
            id: 'case004',
            name: '陈先生',
            age: 32,
            avatar: '👨',
            department: 'plastic',
            project: '双眼皮修复',
            subtitle: '双眼皮失败修复咨询',
            description: '5年前做的埋线双眼皮，现在线掉了，眼皮松弛，想要修复',
            channel: 'phone',
            tags: ['男性顾客', '修复手术', '双眼皮'],
            hiddenRisks: [
                { id: 'risk1', clue: '有高血压，一直在吃药控制', type: 'health', severity: 'danger', revealAfter: 'blood_clotting' },
                { id: 'risk2', clue: '每天抽一包烟，抽了10年', type: 'health', severity: 'warning', revealAfter: 'smoke' }
            ],
            budget: '2-3万',
            expectations: '想要自然的双眼皮，不要太宽，修复之前的问题',
            injectionHistory: '无注射史',
            bloodClotting: '高血压病史5年，规律服药控制',
            allergies: '无药物过敏史',
            menstrual: '不适用',
            smoking: '每天1包，10年烟龄',
            previousSurgery: '5年前埋线双眼皮',
            correctTriage: 'nurse',
            triageReason: '顾客是修复手术，且有高血压病史和长期吸烟史，这些都会增加手术风险，影响术后恢复。必须先由护士进行详细的术前检查，包括血压测量、血常规检查，确认身体状况适合手术。',
            openingMessage: '你好，我5年前做过埋线双眼皮，现在线掉了，眼皮也松了，想修复一下。',
            standardAnalysis: {
                correct: [
                    '先护士预检是正确的，高血压和吸烟都是手术风险因素',
                    '了解了之前的手术史，便于修复方案设计'
                ],
                wrong: [],
                missed: [
                    '未确认高血压控制的具体情况和血压水平',
                    '未告知吸烟对术后恢复的影响，建议术前戒烟'
                ],
                riskWarning: '⚠️ 重要风险提示：高血压患者术中出血风险增加，术后肿胀也更明显。吸烟会影响血液循环，延缓伤口愈合，增加感染风险。建议术前至少戒烟2周。',
                bestPractice: '修复手术标准流程：了解失败原因→评估当前状态→询问全身病史→护士预检（基础检查）→专家面诊→制定修复方案→确认手术时间（建议术前戒烟）'
            }
        },
        {
            id: 'case005',
            name: '刘女士',
            age: 45,
            avatar: '👩‍🦳',
            department: 'consultant',
            project: '全面部年轻化',
            subtitle: '全面部抗衰咨询',
            description: '感觉自己衰老明显，想要做全面部提升，但不确定做什么项目好',
            channel: 'ad',
            tags: ['中年女性', '抗衰需求', '需求不明确'],
            hiddenRisks: [
                { id: 'risk1', clue: '有糖尿病，血糖控制得还可以', type: 'health', severity: 'danger', revealAfter: 'blood_clotting' },
                { id: 'risk2', clue: '心脏不太好，有时候会胸闷', type: 'health', severity: 'danger', revealAfter: 'blood_clotting' }
            ],
            budget: '10-20万',
            expectations: '希望看起来年轻5-10岁，但不要太夸张，要自然',
            injectionHistory: '2年前打过玻尿酸填充法令纹',
            bloodClotting: '糖尿病病史10年，口服降糖药控制；有冠心病史',
            allergies: '无过敏史',
            menstrual: '已绝经',
            smoking: '不吸烟',
            previousSurgery: '10年前做过眼袋手术',
            correctTriage: 'consultant',
            triageReason: '顾客需求不明确，预算充足但有糖尿病和心脏病等重要基础疾病。需要先由资深咨询师进行详细沟通，梳理具体需求，评估身体状况，然后再推荐合适的多学科联合治疗方案，避免盲目推荐项目。',
            openingMessage: '医生，我今年45了，感觉整个人都老了，想做点项目改善一下，但又不知道做什么好，你帮我看看吧。',
            standardAnalysis: {
                correct: [
                    '选择资深咨询师是正确的，顾客需求不明确需要引导',
                    '了解了基础疾病，便于后续方案设计的风险把控',
                    '确认了预算范围，便于推荐合适的方案组合'
                ],
                wrong: [],
                missed: [
                    '未详细询问心脏病的具体类型和治疗情况',
                    '未确认近期血糖控制水平',
                    '未做详细的面部衰老评估'
                ],
                riskWarning: '⚠️ 重要风险提示：糖尿病患者手术感染风险高，伤口愈合慢。心脏病患者在麻醉和手术过程中可能出现心血管并发症。任何有创操作前都需要请内科医生会诊评估。',
                bestPractice: '复杂抗衰咨询标准流程：全面部评估→了解健康状况→梳理核心诉求→资深咨询师制定方案→多学科医生会诊→确认治疗计划（分阶段进行）'
            }
        },
        {
            id: 'case006',
            name: '赵小姐',
            age: 23,
            avatar: '👩‍🎓',
            department: 'dermatology',
            project: '祛痘坑+毛孔粗大',
            subtitle: '皮肤问题综合改善',
            description: '学生党，脸上有很多痘坑和粗大毛孔，想改善皮肤质地',
            channel: 'online',
            tags: ['学生', '痘坑', '预算有限'],
            hiddenRisks: [
                { id: 'risk1', clue: '现在还在长痘痘，有炎症', type: 'health', severity: 'warning', revealAfter: 'expectation' },
                { id: 'risk2', clue: '之前自己挤过痘痘，留了很多疤', type: 'history', severity: 'info', revealAfter: 'previous_surgery' }
            ],
            budget: '5千-1万',
            expectations: '希望痘坑能平一些，毛孔小一些，皮肤细腻一点',
            injectionHistory: '无注射史',
            bloodClotting: '正常',
            allergies: '对部分抗生素过敏',
            menstrual: '正常',
            smoking: '不吸烟',
            previousSurgery: '无医美史，自行挤压痘痘史',
            correctTriage: 'dermatology',
            triageReason: '顾客是典型的皮肤问题，有活动性痤疮和痘坑。皮肤科医生可以先控制炎症，再制定分阶段的痘坑治疗方案。同时需要指导正确的皮肤护理，避免继续挤压造成更多损伤。',
            openingMessage: '医生您好，我脸上有好多痘坑，毛孔也很大，想改善一下。我还是学生，预算有限，有没有性价比高的方案？',
            standardAnalysis: {
                correct: [
                    '选择皮肤科医生是正确的，是典型的皮肤治疗问题',
                    '了解了预算，便于推荐性价比高的方案',
                    '确认了过敏史，避免用药风险'
                ],
                wrong: [],
                missed: [
                    '未询问具体的抗生素过敏种类',
                    '未了解日常护肤习惯，便于给出护理指导'
                ],
                riskWarning: '⚠️ 重要风险提示：有活动性炎症时不适合做有创的痘坑治疗，必须先控制炎症。自行挤压痘痘会加重炎症和疤痕，需要纠正。',
                bestPractice: '痘坑治疗标准流程：皮肤检测→炎症评估→先控制炎症→分阶段治疗（点阵激光/微针等）→配合医学护肤品→定期复诊'
            }
        }
    ],

    doctors: [
        {
            id: 'doc001',
            name: '王明远',
            title: '整形外科主任医师',
            avatar: '👨‍⚕️',
            department: 'plastic',
            specialty: '擅长鼻综合整形、眼综合整形、面部年轻化手术。从事整形美容外科工作20年，完成各类整形手术上万例。',
            tags: ['鼻整形专家', '眼整形', '面部提升', '主任医师'],
            experience: '20年',
            cases: '10000+'
        },
        {
            id: 'doc002',
            name: '李雪梅',
            title: '整形外科副主任医师',
            avatar: '👩‍⚕️',
            department: 'plastic',
            specialty: '专注眼整形修复、自体脂肪移植、隆胸手术。曾在韩国、日本进修学习，技术精湛，审美独到。',
            tags: ['眼修复', '脂肪移植', '隆胸', '副主任医师'],
            experience: '15年',
            cases: '8000+'
        },
        {
            id: 'doc003',
            name: '张雅芳',
            title: '皮肤科主任医师',
            avatar: '👩‍🔬',
            department: 'dermatology',
            specialty: '擅长黄褐斑、痤疮、疤痕的综合治疗，以及激光美容、光子嫩肤等皮肤年轻化治疗。',
            tags: ['黄褐斑专家', '痤疮治疗', '激光美容', '主任医师'],
            experience: '18年',
            cases: '15000+'
        },
        {
            id: 'doc004',
            name: '陈建华',
            title: '皮肤科副主任医师',
            avatar: '👨‍🔬',
            department: 'dermatology',
            specialty: '专注敏感性肌肤修复、抗衰老治疗、问题性皮肤管理。对各类皮肤病的诊治有丰富经验。',
            tags: ['敏感肌', '抗衰', '皮肤管理', '副主任医师'],
            experience: '12年',
            cases: '10000+'
        },
        {
            id: 'doc005',
            name: '刘思琪',
            title: '注射科主治医师',
            avatar: '💉',
            department: 'injection',
            specialty: '擅长玻尿酸填充、肉毒素除皱、瘦脸针、埋线提升等微整形项目，注射手法轻柔精准。',
            tags: ['玻尿酸', '肉毒素', '埋线提升', '主治医师'],
            experience: '8年',
            cases: '12000+'
        },
        {
            id: 'doc006',
            name: '周晓彤',
            title: '资深美学设计师',
            avatar: '👩‍💼',
            department: 'consultant',
            specialty: '资深形象设计顾问，擅长面部美学整体设计、多项目联合方案制定，深谙顾客心理需求。',
            tags: ['美学设计', '方案制定', '顾客管理', '资深'],
            experience: '10年',
            cases: '5000+'
        }
    ],

    projects: [
        {
            id: 'proj001',
            name: '鼻综合整形',
            category: 'plastic',
            description: '通过植入假体、自体软骨等材料，综合改善鼻梁高度、鼻头形态、鼻孔形状等多个鼻部问题的手术。',
            risk: '手术风险包括感染、出血、假体排异、形态不满意等。术前需做详细检查，术后需要1-3个月恢复期。',
            suitable: '鼻梁低平、鼻头圆钝、鼻翼宽大、鼻孔形态不佳者',
            duration: '2-3小时',
            recovery: '1-3个月'
        },
        {
            id: 'proj002',
            name: '眼综合整形',
            category: 'plastic',
            description: '包括双眼皮、开眼角、去眼袋、提肌等多个眼部手术的综合项目，整体美化眼型。',
            risk: '可能出现的风险有感染、出血、疤痕、双眼皮不对称、眼睑外翻等。',
            suitable: '单眼皮、内双眼皮、眼袋明显、上睑下垂者',
            duration: '1.5-2.5小时',
            recovery: '1-2个月'
        },
        {
            id: 'proj003',
            name: '黄褐斑综合治疗',
            category: 'dermatology',
            description: '采用内服药物+外用药物+激光治疗+医学护肤相结合的综合方案，分阶段改善黄褐斑。',
            risk: '治疗过程中可能出现皮肤发红、干燥、色素沉着加重等反应。需严格防晒，按疗程治疗。',
            suitable: '黄褐斑、雀斑、老年斑等各类色斑患者',
            duration: '按疗程，每次约30分钟',
            recovery: '不影响日常，需注意防晒'
        },
        {
            id: 'proj004',
            name: '点阵激光祛痘坑',
            category: 'dermatology',
            description: '通过点阵激光作用于皮肤，刺激胶原蛋白再生，改善痘坑、毛孔粗大等问题。',
            risk: '术后会有红肿、结痂，需做好皮肤护理和防晒。有活动性炎症时不宜治疗。',
            suitable: '痤疮后痘坑、毛孔粗大、皮肤粗糙者',
            duration: '每次约40分钟',
            recovery: '3-7天结痂脱落'
        },
        {
            id: 'proj005',
            name: '玻尿酸填充',
            category: 'injection',
            description: '通过注射玻尿酸填充面部凹陷部位，如隆鼻、丰下巴、丰太阳穴、填充法令纹等。',
            risk: '可能出现局部红肿、淤青、感染，严重者可能出现血管栓塞。需由经验丰富的医生操作。',
            suitable: '面部凹陷、轮廓不佳、希望通过微整形改善者',
            duration: '15-30分钟',
            recovery: '1-3天消肿'
        },
        {
            id: 'proj006',
            name: '肉毒素注射',
            category: 'injection',
            description: '通过注射肉毒素放松肌肉，达到除皱、瘦脸、瘦肩、瘦腿等效果。',
            risk: '可能出现局部麻木、表情僵硬、双侧不对称等，通常2-4周可恢复。孕期、哺乳期禁用。',
            suitable: '动态皱纹、咬肌肥大、小腿肌肉发达者',
            duration: '10-20分钟',
            recovery: '无恢复期，效果1周左右显现'
        }
    ],

    rankings: [
        { name: '张医生', score: 9850, avatar: '👨‍⚕️' },
        { name: '李咨询师', score: 9520, avatar: '👩‍💼' },
        { name: '王护士', score: 9180, avatar: '👩‍⚕️' },
        { name: '赵学员', score: 8750, avatar: '👨‍🎓' },
        { name: '刘医生', score: 8420, avatar: '👩‍⚕️' },
        { name: '陈咨询师', score: 8100, avatar: '👩‍💼' },
        { name: '周学员', score: 7680, avatar: '👩‍🎓' },
        { name: '吴护士', score: 7350, avatar: '👨‍⚕️' },
        { name: '郑学员', score: 6920, avatar: '👨‍🎓' },
        { name: '孙学员', score: 6580, avatar: '👩‍🎓' }
    ],

    politePhrases: [
        '请问',
        '您',
        '好的',
        '谢谢',
        '不客气',
        '请稍等',
        '理解您的心情',
        '您看这样可以吗'
    ],

    impolitePhrases: [
        '你',
        '必须',
        '不行',
        '不知道',
        '不是告诉你了吗',
        '你自己看着办'
    ]
};

const GameState = {
    currentCase: null,
    currentModule: 'lobby',
    askedQuestions: [],
    collectedInfo: {},
    revealedRisks: [],
    selectedTriage: null,
    dialogueMessages: [],
    totalScore: 0,
    wrongAnswers: [],
    completedCases: [],
    playerName: '新咨询师'
};
