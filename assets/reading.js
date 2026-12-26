// assets/reading.js — 阅读问答数据（原创，40 条）
// 主题：英语学习方法 / 口语表达 / 日常对话
// 格式：{ q, summary, a_en, a_zh }
window.READING_DATA = [
  {
    q: '如何让自己开始用英语思维？',
    summary: '用标签、复述和语言切换建立英文思维习惯。',
    a_en: 'Label objects around you in English, narrate what you are doing, and switch your phone language to English. Small daily habits build an English mindset faster than translation.',
    a_zh: '把身边的东西贴上英文标签，用英语描述自己在做什么，并将手机语言切换为英文。这些小习惯比翻译更快地建立英文思维。'
  },
  {
    q: '独自练习口语的好方法有哪些？',
    summary: '对着镜子说话、影子跟读和录音对比。',
    a_en: 'Talk to yourself in front of a mirror, shadow movie lines, and record your voice to compare with native speakers. Output matters more than perfect input.',
    a_zh: '对着镜子说英语，模仿电影台词进行影子跟读，并录音与母语者对比。输出比完美的输入更重要。'
  },
  {
    q: '背单词最容易记住的方式是什么？',
    summary: '在句子中学习单词，而不是孤立背诵。',
    a_en: 'Learn words inside sentences and real contexts instead of isolated lists. A word remembered with a story or a situation is much harder to forget.',
    a_zh: '在句子和真实语境中学习单词，而不是孤立地背单词表。与故事或场景联系的单词更难遗忘。'
  },
  {
    q: '怎么克服说英语时的紧张感？',
    summary: '先从低压力环境开始，接受犯错。',
    a_en: 'Start with low-pressure situations such as language apps or talking to yourself. Accept that mistakes are part of learning; fluency grows through use, not silence.',
    a_zh: '从低压力环境开始，比如语言APP或自言自语。接受犯错是学习的一部分；流利来自使用，而非沉默。'
  },
  {
    q: '听力不明白怎么办？',
    summary: '多听短音频，逐句听写，反复跟读。',
    a_en: 'Listen to short audio clips repeatedly, write down what you hear sentence by sentence, and then shadow the speaker. Your ear adapts to rhythm and linking over time.',
    a_zh: '反复听短音频，逐句听写，然后跟读模仿。长期下来，你的耳朵会适应英语的节奏和连读。'
  },
  {
    q: '每天练习多少时间合适？',
    summary: '坚持每天短时练习，胜过偶尔长时间突击。',
    a_en: 'Fifteen focused minutes every day beats three hours once a week. Consistency builds memory; intensity without regularity fades quickly.',
    a_zh: '每天专注练习十五分钟，胜过一周突击三小时。持续性建立记忆；没有规律的强度很快就会消退。'
  },
  {
    q: '怎么提高英语发音的准确度？',
    summary: '对照音标，慢速模仿母语者，录音纠错。',
    a_en: 'Check the IPA symbols, slow down native recordings, imitate them, and record yourself to find the gaps. Clear pronunciation comes from awareness and repetition.',
    a_zh: '查看音标符号，放慢母语录音的速度进行模仿，并录音找出差距。清晰的发音来自意识和重复。'
  },
  {
    q: '如何扩大英语词汇量？',
    summary: '多读感兴趣的材料，记录高频生词。',
    a_en: 'Read materials you actually enjoy, and note down words that appear repeatedly. Frequency matters more than difficulty; words you meet often stick naturally.',
    a_zh: '阅读你真正感兴趣的材料，记录反复出现的生词。出现频率比难度更重要；经常遇到的单词会自然记住。'
  },
  {
    q: '口语考试前如何快速热身？',
    summary: '大声朗读熟悉的文章，简单自我介绍。',
    a_en: 'Read a familiar text aloud, introduce yourself in simple sentences, and answer common questions out loud. Warming up your mouth reduces stiffness during the test.',
    a_zh: '大声朗读熟悉的文章，用简单句自我介绍，并大声回答常见问题。热身能减轻考试时的口舌僵硬。'
  },
  {
    q: '英语语法怎么学才不枯燥？',
    summary: '在例句中学习语法，而不是死记规则。',
    a_en: 'Learn grammar through example sentences instead of memorizing rules in isolation. Understand how a structure is used, then try making your own sentences.',
    a_zh: '在例句中学习语法，而不是孤立地死记规则。理解结构是怎么使用的，然后尝试自己造句。'
  },
  {
    q: '如何练习英语中的连读和弱读？',
    summary: '跟读自然语速材料，关注词与词的连接。',
    a_en: 'Shadow natural-speed dialogues and pay attention to where words connect and which sounds become weak. English flows in chunks, not separate words.',
    a_zh: '跟读自然语速的对话，关注单词之间的连接以及哪些音会变弱。英语是以语块流动，而非孤立单词。'
  },
  {
    q: '旅游英语最常用的表达是什么？',
    summary: '询问方向、点餐、入住酒店的常用句。',
    a_en: 'Where is the nearest subway station? Could I see the menu, please? I have a reservation under the name of... Politeness and key nouns cover most situations.',
    a_zh: '最近的地铁站在哪里？我可以看看菜单吗？我以……名字预订了房间。礼貌和关键名词能应付大多数场景。'
  },
  {
    q: '餐厅点餐怎么说比较得体？',
    summary: '用 could I / may I 而不是直接点单。',
    a_en: 'Could I have the grilled salmon, please? And a glass of sparkling water. Adding please and using could makes the request sound polite, not demanding.',
    a_zh: '我能点一份烤三文鱼吗，请？再来一杯有汽水。用 please 和 could 能让请求听起来礼貌，而不是命令。'
  },
  {
    q: '怎么向陌生人问路？',
    summary: '用 Excuse me 开头，问 How do I get to...',
    a_en: 'Excuse me, how do I get to the museum from here? Is it within walking distance? Thank the person even if they cannot help you.',
    a_zh: '对不起，从这里怎么去博物馆？走路能到吗？即使对方帮不上忙，也要道谢。'
  },
  {
    q: '酒店入住时常用英语是什么？',
    summary: 'I have a reservation 和 Can I have the key?',
    a_en: 'I have a reservation under the name of Zhang. Could you tell me the Wi-Fi password? What time is check-out? These phrases handle most front-desk talks.',
    a_zh: '我以张三的名字预订了房间。能告诉我Wi-Fi密码吗？退房时间是几点？这些短语能应付大部分前台对话。'
  },
  {
    q: '怎么用英语闲聊天气？',
    summary: 'It\'s sunny / It looks like rain 等常用说法。',
    a_en: 'Lovely day, isn\'t it? It looks like it might rain later. Weather is a safe and classic small-talk topic in English-speaking cultures.',
    a_zh: '今天天气真不错，是吧？看来后来可能会下雨。天气是英语国家里安全又经典的闲聊话题。'
  },
  {
    q: '自我介绍怎么说才自然？',
    summary: '姓名、工作/学业、兴趣爱好三部分即可。',
    a_en: 'Hi, I\'m Lin. I study computer science at university, and in my free time I enjoy reading science fiction and playing badminton. Nice to meet you.',
    a_zh: '你好，我是林。我在大学学习计算机科学，业余时间喜欢阅读科幻小说和打羽毛球。很高兴认识你。'
  },
  {
    q: '怎么表达不赞同别人的观点？',
    summary: '用 I see your point, but… 软化语气。',
    a_en: 'I see your point, but I think there might be another way to look at it. Soften disagreement with acknowledgement instead of flat negation.',
    a_zh: '我明白你的观点，但我觉得也许可以换个角度看待。用认可再提出不同意见，比直接否定更温和。'
  },
  {
    q: '英语会议中怎么礼貌插话？',
    summary: '用 Sorry to interrupt / May I add something?',
    a_en: 'Sorry to interrupt, may I add something here? I believe the data shows a different trend. Wait for a pause before speaking.',
    a_zh: '抱歉打断一下，我能补充一点吗？我认为数据显示不同趋势。在停顿处再开口说话。'
  },
  {
    q: '如何写出更地道的英语邮件？',
    summary: '开头问候，正文简洁，结尾感谢与期待回复。',
    a_en: 'Dear Ms. Smith, I am writing to follow up on our last meeting. Please let me know if you need more information. Best regards, Lin.',
    a_zh: '史密斯女士，我写此信是为跟进我们上次的会面。如需更多信息，请告知。此致，林。'
  },
  {
    q: '如何记忆英语不规则动词变化？',
    summary: '按变化规律分组，在句子中练习。',
    a_en: 'Group irregular verbs by similar patterns such as sing-sang-sung and drink-drank-drunk. Practice them in short sentences instead of raw lists.',
    a_zh: '按变化规律把不规则动词分组，比如 sing-sang-sung 和 drink-drank-drunk。在简短句子中练习，而不是死记列表。'
  },
  {
    q: '英语时态容易混淆怎么办？',
    summary: '关注时间词，对比现在完成时与一般过去时。',
    a_en: 'Pay attention to time words such as already, yet, and last week. Present perfect connects to now; simple past talks about a finished time.',
    a_zh: '关注 already、yet、last week 等时间词。现在完成时与“现在”有关；一般过去时讲的是已完成的时间。'
  },
  {
    q: '如何用英语表达祝贺？',
    summary: 'Congratulations on… / Well done!',
    a_en: 'Congratulations on your new job! Well done on passing the exam. Add what you are happy about to make it sincere.',
    a_zh: '祝贺你的新工作！考试通过，做得好！补充你开心的具体原因，会显得更真诚。'
  },
  {
    q: '怎么用英语道歉？',
    summary: 'I\'m sorry about… / I apologize for…',
    a_en: 'I\'m sorry about being late; the traffic was terrible. I apologize for the mistake and will fix it right away.',
    a_zh: '抱歉迟到了；交通太糟糕了。我为这个错误道歉，会立即改正。'
  },
  {
    q: '英语赞美别人怎么说？',
    summary: 'You look great / That\'s a wonderful…',
    a_en: 'You look great today! That is a wonderful presentation. Genuine compliments build goodwill in daily conversation.',
    a_zh: '今天你看起来很棒！这是一次精彩的演讲。真诚的赞美能在日常对话中建立善意。'
  },
  {
    q: '怎么结束一段英语对话？',
    summary: 'It was nice talking to you / I\'d better go now.',
    a_en: 'It was nice talking to you. I\'d better go now, but let\'s keep in touch. Ending politely leaves a good impression.',
    a_zh: '和你聊天很高兴。我最好现在得去了，但我们保持联系。礼貌地结束会留下好印象。'
  },
  {
    q: '如何练习英语写作？',
    summary: '每天写短日记，请老师或APP修改。',
    a_en: 'Write a short diary entry every day about what happened and how you felt. Have a teacher or an app correct it, then rewrite the corrected version.',
    a_zh: '每天写一篇短日记，记录发生的事和感受。请老师或APP修改，然后重写修改后的版本。'
  },
  {
    q: '英语演讲如何缓解紧张？',
    summary: '充分准备，深呼吸，与听众交流眼神。',
    a_en: 'Prepare your notes well, take deep breaths before starting, and make eye contact with friendly faces in the audience. Nervous energy can become passion.',
    a_zh: '充分准备笔记，开始前深呼吸，与听众中友善的面孔进行眼神交流。紧张的能量可以转化为热情。'
  },
  {
    q: '如何用英语请求帮助？',
    summary: 'Could you help me with… / Would you mind…',
    a_en: 'Could you help me with this form? Would you mind showing me where the library is? Most people are glad to help when asked politely.',
    a_zh: '你能帮我填一下这张表格吗？你能告诉我图书馆在哪里吗？大多数人在被礼貌请求时都很乐意帮忙。'
  },
  {
    q: '英语道别常用哪些说法？',
    summary: 'Goodbye / See you later / Take care.',
    a_en: 'Goodbye! See you later. Take care! Choose the phrase based on how close you are and whether you will meet again.',
    a_zh: '再见！后会有期！保重！根据亲密程度和是否再见来选择短语。'
  },
  {
    q: '如何学好英语语音语调？',
    summary: '听整句语调，模仿升降，不要只读单词。',
    a_en: 'Listen to the intonation of whole sentences: questions often rise, statements often fall. Copy the melody, not just the individual sounds.',
    a_zh: '听整句的语调：疑问句常用升调，陈述句常用降调。模仿语调旋律，而不仅仅是单个音。'
  },
  {
    q: '英语中 how are you 怎么回答比较自然？',
    summary: 'I\'m good, thanks / Not bad, and you?',
    a_en: 'I\'m good, thanks! Not bad, and you? Keep it brief and friendly; you don\'t need a medical report of your health.',
    a_zh: '我很好，谢谢！还可以，你呢？简短友好即可，不需要详细汇报健康状况。'
  },
  {
    q: '如何避免中式英语？',
    summary: '多读地道例句，少逐字翻译中文。',
    a_en: 'Avoid translating Chinese word by word. Read and listen to authentic English so your brain learns natural collocations such as make a decision, not do a decision.',
    a_zh: '避免中文逐字翻译。多阅读和听力地道英语，让大脑学会自然搭配，如 make a decision，而不是 do a decision。'
  },
  {
    q: '怎么用英语预约见面？',
    summary: 'Are you free on… / How about… o\'clock?',
    a_en: 'Are you free on Friday afternoon? How about three o\'clock at the coffee shop near the station? Give a specific time and place.',
    a_zh: '周五下午你有空吗？车站附近的咖啡馆三点怎么样？给出具体时间和地点。'
  },
  {
    q: '英语感谢对方怎么说更诚恳？',
    summary: 'Thanks for… / I really appreciate…',
    a_en: 'Thanks for helping me move. I really appreciate your time and effort. Mentioning what exactly you are thankful for sounds sincere.',
    a_zh: '谢谢你帮我搬家。我真的很感激你的时间和精力。提及具体感谢的内容会显得真诚。'
  },
  {
    q: '如何用英语表达不确定？',
    summary: 'I\'m not sure / Perhaps / Maybe',
    a_en: 'I\'m not sure, but I think the train leaves at nine. Perhaps we should check the schedule online first.',
    a_zh: '我不确定，但我认为火车九点开。也许我们应该先在网上查一下时刻表。'
  },
  {
    q: '英语作业查重怎么避免抄袭？',
    summary: '用自己的话改写，并注明出处。',
    a_en: 'Rewrite ideas in your own words instead of copying sentences. Cite the source when you use someone else\'s data or opinion.',
    a_zh: '用自己的话改写观点，而不是复制句子。使用他人数据或观点时，注明出处。'
  },
  {
    q: '如何用英语介绍家乡？',
    summary: '说城市名、特点、值得去的地方。',
    a_en: 'I come from Hangzhou. It is famous for West Lake and tea. You should definitely visit the temple by the lake.',
    a_zh: '我来自杭州。这里以西湖和茶叶闻名。你一定应该去湖边的寺庙参观。'
  },
  {
    q: '英语面试怎么介绍优缺点？',
    summary: '优点举例，缺点说改进措施。',
    a_en: 'One of my strengths is teamwork; for example, I led a group project last year. A weakness is public speaking, and I am practicing it by joining discussions.',
    a_zh: '我的一个优势是团队合作；比如去年我带领一个小组项目。一个弱点是公开演讲，我正在通过参与讨论来练习。'
  },
  {
    q: '如何保持长期学习英语的动力？',
    summary: '设定小目标，记录进度，奖励自己。',
    a_en: 'Set small goals such as learning five words a day, track your progress, and reward yourself when you reach a milestone. Motivation follows action.',
    a_zh: '设定小目标，比如每天学五个单词，记录进度，达到里程碑时奖励自己。行动能带来动力。'
  },
  {
    q: '英语演讲稿怎么开头吸引人？',
    summary: '用一个问题、一个数字或一个短故事。',
    a_en: 'Have you ever imagined losing all your photos in one second? That is why today I want to talk about backup. Start with curiosity or a story.',
    a_zh: '你是否想象过一秒钟丢失所有照片？这就是今天我想谈备份的原因。用好奇心或一个短故事开头。'
  },
  {
    q: '如何用英语处理投诉？',
    summary: '先道歉，再说解决方案，再确认。',
    a_en: 'I am sorry for the trouble this caused. Here is what I can do to fix it. Will that work for you? Apologize, solve, then confirm.',
    a_zh: '抱歉造成了麻烦。这是我可以解决的问题。这样可以吗？先道歉，再说方案，再确认。'
  },
  {
    q: '英语闲聊周末怎么聊？',
    summary: 'What did you do over the weekend? / Anything fun?',
    a_en: 'What did you do over the weekend? Anything fun? I just stayed home and watched some movies. Keep questions open and listen.',
    a_zh: '周末做了什么？有什么有趣的事吗？我只是待在家里看了些电影。提开放式问题并倾听。'
  },
  {
    q: '如何给英语文章做摘要？',
    summary: '找主旨句，用自己的话概括关键点。',
    a_en: 'Find the topic sentence of each paragraph, then rewrite the key points in your own words without copying the original text.',
    a_zh: '找出每段的主旨句，然后用自己的话概括关键点，不要复制原文。'
  },
  {
    q: '英语口语中的 filler 词怎么用？',
    summary: 'Well / You know / I mean 适度使用。',
    a_en: 'Well, I mean, it was okay, you know? Fillers give you thinking time, but using too many makes you sound unprepared.',
    a_zh: '嗯，我的意思是，还可以，你知道？填充词能给你思考时间，但用得太多会显得没准备。'
  },
  {
    q: '如何用英语说再见并约下次？',
    summary: 'Let\'s meet again / I\'ll text you.',
    a_en: 'Let\'s meet again next week. I\'ll text you the details. Have a good one!',
    a_zh: '下周我们再见。我会把细节发短信给你。祝你愉快！'
  },
  {
    q: '英语元音长短怎么区分？',
    summary: ' ship vs sheep 等最小对立对练习。',
    a_en: 'Practice minimal pairs such as ship versus sheep and sit versus seat. Length changes meaning, so listen closely to the vowel duration.',
    a_zh: '练习最小对立对，如 ship 和 sheep，sit 和 seat。音长会改变意思，要仔细听元音时长。'
  },
  {
    q: '英语中how are you 怎么回答比较自然？',
    summary: '复练：简短友好的回答即可。',
    a_en: 'Pretty good, thanks. How about yourself? A short, upbeat reply keeps the conversation moving.',
    a_zh: '挺好的，谢谢。你呢？简短、积极的回答能让对话继续下去。'
  }
];
