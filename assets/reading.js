// assets/reading.js — 阅读问答数据（原创，100 条）
// 主题：英语学习方法 / 口语表达 / 日常对话 / 职场 / 旅行
// 格式：{ q, summary, a_en, a_zh }
window.READING_DATA = [
  {
    q: "如何让自己开始用英语思维？",
    summary: "用标签、复述和语言切换建立英文思维习惯。",
    a_en: "Label objects around you in English, narrate what you are doing, and switch your phone language to English. Small daily habits build an English mindset faster than translation.",
    a_zh: "把身边的东西贴上英文标签，用英语描述自己在做什么，并将手机语言切换为英文。这些小习惯比翻译更快地建立英文思维。"
  },
  {
    q: "独自练习口语的好方法有哪些？",
    summary: "对着镜子说话、影子跟读和录音对比。",
    a_en: "Talk to yourself in front of a mirror, shadow movie lines, and record your voice to compare with native speakers. Output matters more than perfect input.",
    a_zh: "对着镜子说英语，模仿电影台词进行影子跟读，并录音与母语者对比。输出比完美的输入更重要。"
  },
  {
    q: "背单词最容易记住的方式是什么？",
    summary: "在句子中学习单词，而不是孤立背诵。",
    a_en: "Learn words inside sentences and real contexts instead of isolated lists. A word remembered with a story or a situation is much harder to forget.",
    a_zh: "在句子和真实语境中学习单词，而不是孤立地背单词表。与故事或场景联系的单词更难遗忘。"
  },
  {
    q: "怎么克服说英语时的紧张感？",
    summary: "先从低压力环境开始，接受犯错。",
    a_en: "Start with low-pressure situations such as language apps or talking to yourself. Accept that mistakes are part of learning; fluency grows through use, not silence.",
    a_zh: "从低压力环境开始，比如语言APP或自言自语。接受犯错是学习的一部分；流利来自使用，而非沉默。"
  },
  {
    q: "听力不明白怎么办？",
    summary: "多听短音频，逐句听写，反复跟读。",
    a_en: "Listen to short audio clips repeatedly, write down what you hear sentence by sentence, and then shadow the speaker. Your ear adapts to rhythm and linking over time.",
    a_zh: "反复听短音频，逐句听写，然后跟读模仿。长期下来，你的耳朵会适应英语的节奏和连读。"
  },
  {
    q: "每天练习多少时间合适？",
    summary: "坚持每天短时练习，胜过偶尔长时间突击。",
    a_en: "Fifteen focused minutes every day beats three hours once a week. Consistency builds memory; intensity without regularity fades quickly.",
    a_zh: "每天专注练习十五分钟，胜过一周突击三小时。持续性建立记忆；没有规律的强度很快就会消退。"
  },
  {
    q: "怎么提高英语发音的准确度？",
    summary: "对照音标，慢速模仿母语者，录音纠错。",
    a_en: "Check the IPA symbols, slow down native recordings, imitate them, and record yourself to find the gaps. Clear pronunciation comes from awareness and repetition.",
    a_zh: "查看音标符号，放慢母语录音的速度进行模仿，并录音找出差距。清晰的发音来自意识和重复。"
  },
  {
    q: "如何扩大英语词汇量？",
    summary: "多读感兴趣的材料，记录高频生词。",
    a_en: "Read materials you actually enjoy, and note down words that appear repeatedly. Frequency matters more than difficulty; words you meet often stick naturally.",
    a_zh: "阅读你真正感兴趣的材料，记录反复出现的生词。出现频率比难度更重要；经常遇到的单词会自然记住。"
  },
  {
    q: "口语考试前如何快速热身？",
    summary: "大声朗读熟悉的文章，简单自我介绍。",
    a_en: "Read a familiar text aloud, introduce yourself in simple sentences, and answer common questions out loud. Warming up your mouth reduces stiffness during the test.",
    a_zh: "大声朗读熟悉的文章，用简单句自我介绍，并大声回答常见问题。热身能减轻考试时的口舌僵硬。"
  },
  {
    q: "英语语法怎么学才不枯燥？",
    summary: "在例句中学习语法，而不是死记规则。",
    a_en: "Learn grammar through example sentences instead of memorizing rules in isolation. Understand how a structure is used, then try making your own sentences.",
    a_zh: "在例句中学习语法，而不是孤立地死记规则。理解结构是怎么使用的，然后尝试自己造句。"
  },
  {
    q: "如何练习英语中的连读和弱读？",
    summary: "跟读自然语速材料，关注词与词的连接。",
    a_en: "Shadow natural-speed dialogues and pay attention to where words connect and which sounds become weak. English flows in chunks, not separate words.",
    a_zh: "跟读自然语速的对话，关注单词之间的连接以及哪些音会变弱。英语是以语块流动，而非孤立单词。"
  },
  {
    q: "旅游英语最常用的表达是什么？",
    summary: "询问方向、点餐、入住酒店的常用句。",
    a_en: "Where is the nearest subway station? Could I see the menu, please? I have a reservation under the name of... Politeness and key nouns cover most situations.",
    a_zh: "最近的地铁站在哪里？我可以看看菜单吗？我以……名字预订了房间。礼貌和关键名词能应付大多数场景。"
  },
  {
    q: "餐厅点餐怎么说比较得体？",
    summary: "用 could I / may I 而不是直接点单。",
    a_en: "Could I have the grilled salmon, please? And a glass of sparkling water. Adding please and using could makes the request sound polite, not demanding.",
    a_zh: "我能点一份烤三文鱼吗，请？再来一杯有汽水。用 please 和 could 能让请求听起来礼貌，而不是命令。"
  },
  {
    q: "怎么向陌生人问路？",
    summary: "用 Excuse me 开头，问 How do I get to...",
    a_en: "Excuse me, how do I get to the museum from here? Is it within walking distance? Thank the person even if they cannot help you.",
    a_zh: "对不起，从这里怎么去博物馆？走路能到吗？即使对方帮不上忙，也要道谢。"
  },
  {
    q: "酒店入住时常用英语是什么？",
    summary: "I have a reservation 和 Can I have the key?",
    a_en: "I have a reservation under the name of Zhang. Could you tell me the Wi-Fi password? What time is check-out? These phrases handle most front-desk talks.",
    a_zh: "我以张三的名字预订了房间。能告诉我Wi-Fi密码吗？退房时间是几点？这些短语能应付大部分前台对话。"
  },
  {
    q: "怎么用英语闲聊天气？",
    summary: "It's sunny / It looks like rain 等常用说法。",
    a_en: "Lovely day, isn't it? It looks like it might rain later. Weather is a safe and classic small-talk topic in English-speaking cultures.",
    a_zh: "今天天气真不错，是吧？看来后来可能会下雨。天气是英语国家里安全又经典的闲聊话题。"
  },
  {
    q: "自我介绍怎么说才自然？",
    summary: "姓名、工作/学业、兴趣爱好三部分即可。",
    a_en: "Hi, I'm Lin. I study computer science at university, and in my free time I enjoy reading science fiction and playing badminton. Nice to meet you.",
    a_zh: "你好，我是林。我在大学学习计算机科学，业余时间喜欢阅读科幻小说和打羽毛球。很高兴认识你。"
  },
  {
    q: "怎么表达不赞同别人的观点？",
    summary: "用 I see your point, but… 软化语气。",
    a_en: "I see your point, but I think there might be another way to look at it. Soften disagreement with acknowledgement instead of flat negation.",
    a_zh: "我明白你的观点，但我觉得也许可以换个角度看待。用认可再提出不同意见，比直接否定更温和。"
  },
  {
    q: "英语会议中怎么礼貌插话？",
    summary: "用 Sorry to interrupt / May I add something?",
    a_en: "Sorry to interrupt, may I add something here? I believe the data shows a different trend. Wait for a pause before speaking.",
    a_zh: "抱歉打断一下，我能补充一点吗？我认为数据显示不同趋势。在停顿处再开口说话。"
  },
  {
    q: "如何写出更地道的英语邮件？",
    summary: "开头问候，正文简洁，结尾感谢与期待回复。",
    a_en: "Dear Ms. Smith, I am writing to follow up on our last meeting. Please let me know if you need more information. Best regards, Lin.",
    a_zh: "史密斯女士，我写此信是为跟进我们上次的会面。如需更多信息，请告知。此致，林。"
  },
  {
    q: "如何记忆英语不规则动词变化？",
    summary: "按变化规律分组，在句子中练习。",
    a_en: "Group irregular verbs by similar patterns such as sing-sang-sung and drink-drank-drunk. Practice them in short sentences instead of raw lists.",
    a_zh: "按变化规律把不规则动词分组，比如 sing-sang-sung 和 drink-drank-drunk。在简短句子中练习，而不是死记列表。"
  },
  {
    q: "英语时态容易混淆怎么办？",
    summary: "关注时间词，对比现在完成时与一般过去时。",
    a_en: "Pay attention to time words such as already, yet, and last week. Present perfect connects to now; simple past talks about a finished time.",
    a_zh: "关注 already、yet、last week 等时间词。现在完成时与“现在”有关；一般过去时讲的是已完成的时间。"
  },
  {
    q: "如何用英语表达祝贺？",
    summary: "Congratulations on… / Well done!",
    a_en: "Congratulations on your new job! Well done on passing the exam. Add what you are happy about to make it sincere.",
    a_zh: "祝贺你的新工作！考试通过，做得好！补充你开心的具体原因，会显得更真诚。"
  },
  {
    q: "怎么用英语道歉？",
    summary: "I'm sorry about… / I apologize for…",
    a_en: "I'm sorry about being late; the traffic was terrible. I apologize for the mistake and will fix it right away.",
    a_zh: "抱歉迟到了；交通太糟糕了。我为这个错误道歉，会立即改正。"
  },
  {
    q: "英语赞美别人怎么说？",
    summary: "You look great / That's a wonderful…",
    a_en: "You look great today! That is a wonderful presentation. Genuine compliments build goodwill in daily conversation.",
    a_zh: "今天你看起来很棒！这是一次精彩的演讲。真诚的赞美能在日常对话中建立善意。"
  },
  {
    q: "怎么结束一段英语对话？",
    summary: "It was nice talking to you / I'd better go now.",
    a_en: "It was nice talking to you. I'd better go now, but let's keep in touch. Ending politely leaves a good impression.",
    a_zh: "和你聊天很高兴。我最好现在得去了，但我们保持联系。礼貌地结束会留下好印象。"
  },
  {
    q: "如何练习英语写作？",
    summary: "每天写短日记，请老师或APP修改。",
    a_en: "Write a short diary entry every day about what happened and how you felt. Have a teacher or an app correct it, then rewrite the corrected version.",
    a_zh: "每天写一篇短日记，记录发生的事和感受。请老师或APP修改，然后重写修改后的版本。"
  },
  {
    q: "英语演讲如何缓解紧张？",
    summary: "充分准备，深呼吸，与听众交流眼神。",
    a_en: "Prepare your notes well, take deep breaths before starting, and make eye contact with friendly faces in the audience. Nervous energy can become passion.",
    a_zh: "充分准备笔记，开始前深呼吸，与听众中友善的面孔进行眼神交流。紧张的能量可以转化为热情。"
  },
  {
    q: "如何用英语请求帮助？",
    summary: "Could you help me with… / Would you mind…",
    a_en: "Could you help me with this form? Would you mind showing me where the library is? Most people are glad to help when asked politely.",
    a_zh: "你能帮我填一下这张表格吗？你能告诉我图书馆在哪里吗？大多数人在被礼貌请求时都很乐意帮忙。"
  },
  {
    q: "英语道别常用哪些说法？",
    summary: "Goodbye / See you later / Take care.",
    a_en: "Goodbye! See you later. Take care! Choose the phrase based on how close you are and whether you will meet again.",
    a_zh: "再见！后会有期！保重！根据亲密程度和是否再见来选择短语。"
  },
  {
    q: "如何学好英语语音语调？",
    summary: "听整句语调，模仿升降，不要只读单词。",
    a_en: "Listen to the intonation of whole sentences: questions often rise, statements often fall. Copy the melody, not just the individual sounds.",
    a_zh: "听整句的语调：疑问句常用升调，陈述句常用降调。模仿语调旋律，而不仅仅是单个音。"
  },
  {
    q: "英语中 how are you 怎么回答比较自然？",
    summary: "I'm good, thanks / Not bad, and you?",
    a_en: "I'm good, thanks! Not bad, and you? Keep it brief and friendly; you don't need a medical report of your health.",
    a_zh: "我很好，谢谢！还可以，你呢？简短友好即可，不需要详细汇报健康状况。"
  },
  {
    q: "如何避免中式英语？",
    summary: "多读地道例句，少逐字翻译中文。",
    a_en: "Avoid translating Chinese word by word. Read and listen to authentic English so your brain learns natural collocations such as make a decision, not do a decision.",
    a_zh: "避免中文逐字翻译。多阅读和听力地道英语，让大脑学会自然搭配，如 make a decision，而不是 do a decision。"
  },
  {
    q: "怎么用英语预约见面？",
    summary: "Are you free on… / How about… o'clock?",
    a_en: "Are you free on Friday afternoon? How about three o'clock at the coffee shop near the station? Give a specific time and place.",
    a_zh: "周五下午你有空吗？车站附近的咖啡馆三点怎么样？给出具体时间和地点。"
  },
  {
    q: "英语感谢对方怎么说更诚恳？",
    summary: "Thanks for… / I really appreciate…",
    a_en: "Thanks for helping me move. I really appreciate your time and effort. Mentioning what exactly you are thankful for sounds sincere.",
    a_zh: "谢谢你帮我搬家。我真的很感激你的时间和精力。提及具体感谢的内容会显得真诚。"
  },
  {
    q: "如何用英语表达不确定？",
    summary: "I'm not sure / Perhaps / Maybe",
    a_en: "I'm not sure, but I think the train leaves at nine. Perhaps we should check the schedule online first.",
    a_zh: "我不确定，但我认为火车九点开。也许我们应该先在网上查一下时刻表。"
  },
  {
    q: "英语作业查重怎么避免抄袭？",
    summary: "用自己的话改写，并注明出处。",
    a_en: "Rewrite ideas in your own words instead of copying sentences. Cite the source when you use someone else's data or opinion.",
    a_zh: "用自己的话改写观点，而不是复制句子。使用他人数据或观点时，注明出处。"
  },
  {
    q: "如何用英语介绍家乡？",
    summary: "说城市名、特点、值得去的地方。",
    a_en: "I come from Hangzhou. It is famous for West Lake and tea. You should definitely visit the temple by the lake.",
    a_zh: "我来自杭州。这里以西湖和茶叶闻名。你一定应该去湖边的寺庙参观。"
  },
  {
    q: "英语面试怎么介绍优缺点？",
    summary: "优点举例，缺点说改进措施。",
    a_en: "One of my strengths is teamwork; for example, I led a group project last year. A weakness is public speaking, and I am practicing it by joining discussions.",
    a_zh: "我的一个优势是团队合作；比如去年我带领一个小组项目。一个弱点是公开演讲，我正在通过参与讨论来练习。"
  },
  {
    q: "如何保持长期学习英语的动力？",
    summary: "设定小目标，记录进度，奖励自己。",
    a_en: "Set small goals such as learning five words a day, track your progress, and reward yourself when you reach a milestone. Motivation follows action.",
    a_zh: "设定小目标，比如每天学五个单词，记录进度，达到里程碑时奖励自己。行动能带来动力。"
  },
  {
    q: "英语演讲稿怎么开头吸引人？",
    summary: "用一个问题、一个数字或一个短故事。",
    a_en: "Have you ever imagined losing all your photos in one second? That is why today I want to talk about backup. Start with curiosity or a story.",
    a_zh: "你是否想象过一秒钟丢失所有照片？这就是今天我想谈备份的原因。用好奇心或一个短故事开头。"
  },
  {
    q: "如何用英语处理投诉？",
    summary: "先道歉，再说解决方案，再确认。",
    a_en: "I am sorry for the trouble this caused. Here is what I can do to fix it. Will that work for you? Apologize, solve, then confirm.",
    a_zh: "抱歉造成了麻烦。这是我可以解决的问题。这样可以吗？先道歉，再说方案，再确认。"
  },
  {
    q: "英语闲聊周末怎么聊？",
    summary: "What did you do over the weekend? / Anything fun?",
    a_en: "What did you do over the weekend? Anything fun? I just stayed home and watched some movies. Keep questions open and listen.",
    a_zh: "周末做了什么？有什么有趣的事吗？我只是待在家里看了些电影。提开放式问题并倾听。"
  },
  {
    q: "如何给英语文章做摘要？",
    summary: "找主旨句，用自己的话概括关键点。",
    a_en: "Find the topic sentence of each paragraph, then rewrite the key points in your own words without copying the original text.",
    a_zh: "找出每段的主旨句，然后用自己的话概括关键点，不要复制原文。"
  },
  {
    q: "英语口语中的 filler 词怎么用？",
    summary: "Well / You know / I mean 适度使用。",
    a_en: "Well, I mean, it was okay, you know? Fillers give you thinking time, but using too many makes you sound unprepared.",
    a_zh: "嗯，我的意思是，还可以，你知道？填充词能给你思考时间，但用得太多会显得没准备。"
  },
  {
    q: "如何用英语说再见并约下次？",
    summary: "Let's meet again / I'll text you.",
    a_en: "Let's meet again next week. I'll text you the details. Have a good one!",
    a_zh: "下周我们再见。我会把细节发短信给你。祝你愉快！"
  },
  {
    q: "英语元音长短怎么区分？",
    summary: " ship vs sheep 等最小对立对练习。",
    a_en: "Practice minimal pairs such as ship versus sheep and sit versus seat. Length changes meaning, so listen closely to the vowel duration.",
    a_zh: "练习最小对立对，如 ship 和 sheep，sit 和 seat。音长会改变意思，要仔细听元音时长。"
  },
  {
    q: "英语中怎么表达同意与部分同意？",
    summary: "Absolutely / I see your point, but...",
    a_en: "Use Absolutely or Exactly for full agreement, and I see your point, but... when you only partly agree. Naming the part you accept makes the reply sound thoughtful rather than blunt.",
    a_zh: "完全同意用 Absolutely 或 Exactly；部分同意用 I see your point, but...。先说出你认同的部分，回复会显得更有分寸，而不是生硬。"
  },
  {
    q: "怎么用英语礼貌地打断别人？",
    summary: "Sorry to interrupt, but... / May I jump in?",
    a_en: "Say Sorry to interrupt, but... or May I jump in here? Keep your tone rising and finish quickly. A short apology plus a clear reason makes interrupting acceptable in most meetings.",
    a_zh: "说 Sorry to interrupt, but... 或 May I jump in here?，语调略上扬并尽快说完。一句简短道歉加明确理由，在多数会议里都能被接受。"
  },
  {
    q: "在商店退换货怎么用英语说明？",
    summary: "I'd like to return / exchange this...",
    a_en: "I would like to return this item, and I have the receipt here. If you want another size, say I would like to exchange it for a larger size. Mention the reason briefly, such as it does not fit.",
    a_zh: "说 I would like to return this item, and I have the receipt here。要换码就说 I would like to exchange it for a larger size，并简短说明原因，例如 it does not fit。"
  },
  {
    q: "机场办理登机手续常用英语怎么说？",
    summary: "check in / window seat / boarding pass",
    a_en: "I am checking in for the flight to London. Could I have a window seat if one is available? Then ask Is the flight on time? and Where is the gate? Boarding pass and baggage drop are the key words to remember.",
    a_zh: "说 I am checking in for the flight to London. Could I have a window seat if one is available? 再问 Is the flight on time? 和 Where is the gate? 记住 boarding pass 与 baggage drop 这两个关键词。"
  },
  {
    q: "乘坐出租车时常用英语有哪些？",
    summary: "Could you take me to... / keep the change",
    a_en: "Say Could you take me to this address? and How much will it cost roughly? If you are in a hurry, ask Could you take the fastest route? When paying, keep the change means you do not need the coins back.",
    a_zh: "说 Could you take me to this address? 和 How much will it cost roughly? 赶时间就问 Could you take the fastest route? 付款时说 keep the change 表示零钱不用找。"
  },
  {
    q: "怎么用英语点咖啡并说明要求？",
    summary: "I'd like a latte, less sugar, please.",
    a_en: "Order with I would like a medium latte, please. Then add your requirement: with oat milk, less sugar, no ice, or extra hot. Ask for it to go if you want it takeaway, and for here if you stay.",
    a_zh: "先说 I would like a medium latte, please. 再补要求：with oat milk / less sugar / no ice / extra hot。外带说 to go，堂食说 for here。"
  },
  {
    q: "怎么用英语简单介绍自己的职业？",
    summary: "I work as a ... / I'm in charge of ...",
    a_en: "Use I work as a software engineer or I work in marketing. Add one sentence about your task: I am in charge of customer support. Keeping it to two sentences makes small talk easy to follow.",
    a_zh: "用 I work as a software engineer 或 I work in marketing，再加一句职责：I am in charge of customer support。两句之内最利于闲聊继续。"
  },
  {
    q: "职场中如何用英语做开场自我介绍？",
    summary: "Hi everyone, I'm ... and I'll be handling ...",
    a_en: "Open with Hi everyone, I am Lin, and I will be handling this project. Add your role and one useful fact about how to reach you. A short, structured opening saves everyone time.",
    a_zh: "开场说 Hi everyone, I am Lin, and I will be handling this project，再补职位与联系方式。简短有结构的开场最省大家时间。"
  },
  {
    q: "英语会议中如何确认对方的意思？",
    summary: "So what you mean is ...?",
    a_en: "Repeat back what you heard: So what you mean is the deadline moves to Friday, right? This shows you are listening and prevents misunderstandings before work starts.",
    a_zh: "把听到的话复述一遍：So what you mean is the deadline moves to Friday, right? 既表示你在听，也能在动手前避免误会。"
  },
  {
    q: "怎么用英语提建议又不显得强硬？",
    summary: "Maybe we could ... / What if we ...?",
    a_en: "Soften suggestions with Maybe we could... or What if we tried...? Adding a question form gives the other person room to disagree without losing face.",
    a_zh: "用 Maybe we could... 或 What if we tried...? 加疑问句，让对方有不同意的空间，不会显得咄咄逼人。"
  },
  {
    q: "英语邮件开头和结尾怎么写更专业？",
    summary: "I hope this email finds you well / Best regards",
    a_en: "Start with Dear Anna, or Hi Anna, and state the purpose in the first line. End with Please let me know if you need anything else and a closing such as Best regards. Short emails get faster replies.",
    a_zh: "开头用 Dear Anna 或 Hi Anna，第一句就点明目的。结尾写 Please let me know if you need anything else，落款用 Best regards。短邮件更容易得到回复。"
  },
  {
    q: "如何用英语婉拒邀请？",
    summary: "Thanks for asking, but I can't make it.",
    a_en: "Say Thanks so much for inviting me, but I cannot make it that day. Offer an alternative if you want: Could we do it next week? A reason is optional; a friendly tone matters more.",
    a_zh: "说 Thanks so much for inviting me, but I cannot make it that day，愿意的话再补 Could we do it next week? 理由可以不说，语气友好更重要。"
  },
  {
    q: "别人道谢时英语怎么回应？",
    summary: "You're welcome / No problem / Happy to help",
    a_en: "You are welcome is the safe standard answer. No problem and Happy to help sound warmer in casual settings. In service contexts, My pleasure is common and polite.",
    a_zh: "You are welcome 是最稳妥的标准回答；No problem 和 Happy to help 在轻松场合更自然；服务场景常用 My pleasure。"
  },
  {
    q: "怎么用英语描述天气变化？",
    summary: "It's clearing up / It's pouring",
    a_en: "Say It is clearing up when clouds leave, It is pouring when rain is heavy, and It is freezing out here when it is very cold. Add a small comment like I hope it holds for the weekend.",
    a_zh: "云散时说 It is clearing up，大雨说 It is pouring，很冷说 It is freezing out here，再补一句 I hope it holds for the weekend 更自然。"
  },
  {
    q: "英语购物时怎么问价格和折扣？",
    summary: "How much is this? / Is there any discount?",
    a_en: "Ask How much is this? or How much does this cost? For deals, say Is there any discount on this? and Do you have it in a smaller size? Check the receipt for the return policy.",
    a_zh: "问 How much is this? 或 How much does this cost? 打折说 Is there any discount on this? 换码问 Do you have it in a smaller size? 并看看小票上的退换政策。"
  },
  {
    q: "怎么用英语请对方再说一遍？",
    summary: "Sorry, could you say that again?",
    a_en: "Say Sorry, could you say that again? or Could you speak a little slower? If you still miss it, ask Could you spell that for me? Being honest beats nodding and misunderstanding.",
    a_zh: "说 Sorry, could you say that again? 或 Could you speak a little slower? 还听不懂就问 Could you spell that for me? 老实问清楚比点头装懂强。"
  },
  {
    q: "怎么用英语描述自己的一天？",
    summary: "I woke up at ... then I ...",
    a_en: "Narrate in order: I woke up at seven, had a quick breakfast, and headed to work. Use then, after that, and finally to link events. This is one of the easiest daily speaking drills.",
    a_zh: "按顺序说：I woke up at seven, had a quick breakfast, and headed to work。用 then / after that / finally 串联事件，这是最简单的每日口语练习。"
  },
  {
    q: "如何在英语中表达惊讶？",
    summary: "Really? / No way! / That's unbelievable!",
    a_en: "Really? and No way! work in casual talk, while That is surprising sounds more neutral at work. Add a follow-up question so the surprise turns into conversation.",
    a_zh: "日常用 Really? 和 No way!，工作场合用 That is surprising 更中性。惊讶后接一个问题，对话才继续得下去。"
  },
  {
    q: "英语中怎么表达遗憾与同情？",
    summary: "I'm sorry to hear that.",
    a_en: "Say I am sorry to hear that or That is really unfortunate. Avoid giving advice immediately; ask Would you like to talk about it? first. Sympathy is about presence, not solutions.",
    a_zh: "说 I am sorry to hear that 或 That is really unfortunate。别急着给建议，先问 Would you like to talk about it? 同情重在陪伴而不是解决方案。"
  },
  {
    q: "如何用英语询问对方的周末计划？",
    summary: "Do you have any plans for the weekend?",
    a_en: "Ask Do you have any plans for the weekend? Then react to the answer: That sounds fun or Nice, a quiet one. Follow-up questions keep small talk alive.",
    a_zh: "问 Do you have any plans for the weekend? 再回应对方：That sounds fun 或 Nice, a quiet one，追问一句就能让闲聊延续。"
  },
  {
    q: "在餐厅怎么用英语请服务员推荐菜？",
    summary: "What would you recommend?",
    a_en: "Ask What would you recommend? or What is popular here? Add your preference: I prefer something light or I cannot eat spicy food. Then confirm: I will have that, please.",
    a_zh: "问 What would you recommend? 或 What is popular here? 再补偏好：I prefer something light / I cannot eat spicy food，最后确认 I will have that, please。"
  },
  {
    q: "怎么用英语抱怨服务问题又不失礼？",
    summary: "Excuse me, I think there's a mistake.",
    a_en: "Start calm: Excuse me, I think there is a mistake with this bill. State the fact, then the request: Could you check it for me? Avoid blaming the person; describe the problem.",
    a_zh: "先平静开口：Excuse me, I think there is a mistake with this bill，再说事实和请求 Could you check it for me? 只描述问题，不指责人。"
  },
  {
    q: "英语里怎么表达“差不多”“还行”？",
    summary: "So-so / Not bad / Pretty good",
    a_en: "Not bad and Pretty good mean it is fine, while So-so means average. Sort of or Kind of softens a statement: I kind of like it. Match the word to how strong you really feel.",
    a_zh: "Not bad 和 Pretty good 表示还不错，So-so 表示一般。Sort of / Kind of 用来弱化语气，如 I kind of like it，按真实感受选词。"
  },
  {
    q: "怎么用英语指路？",
    summary: "Go straight and turn left at ...",
    a_en: "Give steps in order: Go straight for two blocks, then turn left at the traffic light. It is on your right, next to the bank. Landmarks make directions much easier to follow.",
    a_zh: "按顺序给步骤：Go straight for two blocks, then turn left at the traffic light. It is on your right, next to the bank。用明显地标指路更好懂。"
  },
  {
    q: "英语地铁和公交出行常用表达有哪些？",
    summary: "Which line goes to ...? / How many stops?",
    a_en: "Ask Which line goes to the airport? and How many stops is it? For transfers say Do I need to change trains? On the bus, ask Could you tell me when to get off?",
    a_zh: "问 Which line goes to the airport? 和 How many stops is it? 换乘说 Do I need to change trains? 公交上问 Could you tell me when to get off?"
  },
  {
    q: "如何用英语说明身体不舒服？",
    summary: "I have a headache / I don't feel well.",
    a_en: "Say I do not feel well or I have a sore throat. Add how long: It started two days ago. At a clinic, describe symptoms plainly and mention allergies if any.",
    a_zh: "说 I do not feel well 或 I have a sore throat，再补时间 It started two days ago。在诊所平实描述症状，有过敏要说明。"
  },
  {
    q: "在药店买药怎么用英语说？",
    summary: "Do you have anything for a cold?",
    a_en: "Ask Do you have anything for a cold? or something for a cough. Mention who it is for and any allergy. Ask How often should I take it? before you pay.",
    a_zh: "问 Do you have anything for a cold? 或 something for a cough，说明给谁用以及过敏情况，付款前问 How often should I take it?"
  },
  {
    q: "医院挂号怎么用英语表达？",
    summary: "I'd like to see a doctor. / I have an appointment.",
    a_en: "At reception say I would like to see a doctor, or I have an appointment at three. Give your name, ID, and insurance card. Ask Which department should I go to? if unsure.",
    a_zh: "在分诊台说 I would like to see a doctor 或 I have an appointment at three，报姓名、证件与保险卡，不确定就问 Which department should I go to?"
  },
  {
    q: "怎么用英语约时间和确认时间？",
    summary: "Are you free on ...? / Does 3 p.m. work?",
    a_en: "Ask Are you free on Thursday afternoon? and suggest a time: Does three o'clock work for you? Confirm at the end: Great, see you then. Send a short message to repeat the plan.",
    a_zh: "问 Are you free on Thursday afternoon? 再提时间 Does three o'clock work for you? 结尾确认 Great, see you then，最好再发条消息复述安排。"
  },
  {
    q: "怎么用英语谈薪资期望？",
    summary: "I'm looking for a range of ...",
    a_en: "Give a range instead of one number: Based on my experience, I am looking for a range of 15 to 18 thousand a month. Then ask about the whole package, not just the base salary.",
    a_zh: "给区间而不是单一数字：Based on my experience, I am looking for a range of 15 to 18 thousand a month，再问整体待遇而不只是基本工资。"
  },
  {
    q: "英语面试怎么回答为什么离开上一份工作？",
    summary: "I'm looking for more room to grow.",
    a_en: "Stay positive: I am looking for more room to grow in a role like this one. Never criticize a former employer. Connect the reason to what the new job offers.",
    a_zh: "保持正面：I am looking for more room to grow in a role like this one。不要批评前雇主，把原因和这份工作的机会连起来。"
  },
  {
    q: "怎么用英语在会议中汇报进度？",
    summary: "We're on track / We're behind schedule.",
    a_en: "Lead with the status: We are on track, or We are two days behind schedule. Then give the reason and the next step. Numbers make updates convincing: three of five tasks are done.",
    a_zh: "先给结论：We are on track 或 We are two days behind schedule，再说原因和下一步。带上数字更有说服力：three of five tasks are done。"
  },
  {
    q: "英语中如何表达紧急和催促？",
    summary: "This is urgent / Could you speed this up?",
    a_en: "Say This is urgent, we need it by noon. For a softer nudge use Could you speed this up a little? State the deadline and the impact so people understand the priority.",
    a_zh: "说 This is urgent, we need it by noon；想柔和一点就说 Could you speed this up a little? 说清截止时间和影响，别人才懂优先级。"
  },
  {
    q: "怎么用英语写简短的会议纪要？",
    summary: "Decisions, action items, owners, deadlines",
    a_en: "Keep four parts: what was decided, what each person will do, who owns it, and when it is due. Write in short bullet lines: Anna will send the draft by Friday.",
    a_zh: "只写四块：决定了什么、谁做什么、谁负责、何时完成。用短句列点：Anna will send the draft by Friday。"
  },
  {
    q: "英语中怎么表达因果与结果？",
    summary: "because / so / that's why / as a result",
    a_en: "Use because for a reason, so and therefore for a result, and that is why to connect them in speech. As a result fits written reports. Keep one cause per sentence for clarity.",
    a_zh: "because 引出原因，so / therefore 引出结果，口语里常用 that is why，书面报告用 as a result。一句只讲一个因果最清楚。"
  },
  {
    q: "怎么用英语描述图表趋势？",
    summary: "rise sharply / stay flat / drop slightly",
    a_en: "Describe direction and speed: sales rose sharply in May, stayed flat in June, and dropped slightly in July. Add a peak or a low point, then say what caused it.",
    a_zh: "描述方向和幅度：sales rose sharply in May, stayed flat in June, and dropped slightly in July，再点出峰值或低点并说明原因。"
  },
  {
    q: "如何用英语表达比较和最高级？",
    summary: "more ... than / the most ...",
    a_en: "Compare two things with more than or -er than: this plan is cheaper than that one. Compare three or more with the most or the -est: it is the fastest option we have.",
    a_zh: "两者比较用 more than 或 -er than：this plan is cheaper than that one；三者以上用 the most 或 -est：it is the fastest option we have。"
  },
  {
    q: "英语冠词 a/an/the 怎么选才不出错？",
    summary: "首次提到用 a/an，双方已知用 the",
    a_en: "Use a or an for something mentioned for the first time, and the when both sides already know which one. Use an before a vowel sound: an hour, an apple. No article for general plurals: I like cats.",
    a_zh: "第一次提到用 a/an，双方都知道指哪个时用 the。元音音素前用 an：an hour / an apple。泛指复数不加冠词：I like cats。"
  },
  {
    q: "英语中 some 和 any 怎么区分？",
    summary: "肯定句 some，疑问与否定 any",
    a_en: "Use some in positive sentences: I have some questions. Use any in negatives and most questions: Do you have any questions? In offers and requests, some sounds friendlier: Would you like some tea?",
    a_zh: "肯定句用 some：I have some questions；否定和多数疑问用 any：Do you have any questions? 提供或请求时 some 更亲切：Would you like some tea?"
  },
  {
    q: "现在完成时和一般过去时怎么选？",
    summary: "有没有明确过去时间点",
    a_en: "Use the past simple when the time is finished: I saw him yesterday. Use the present perfect when the time is open or the result still matters: I have seen him before. If a specific past time appears, choose the past simple.",
    a_zh: "时间已结束用一般过去时：I saw him yesterday；时间开放或结果影响现在用现在完成时：I have seen him before。出现明确的过去时间点就用过去时。"
  },
  {
    q: "怎么练英语听力里的连读辨音？",
    summary: "听整块而不是逐词",
    a_en: "Listen in chunks instead of single words. Pick one short clip, write what you hear, then compare with the script and mark the linked sounds. Repeat the same clip five times; speed comes after accuracy.",
    a_zh: "按意群听而不是逐词听。选一段短音频，先写下听到的内容，再对照原文标出连读处，同一段听五遍；先准确，再提速。"
  },
  {
    q: "英语口语怎么控制语速和停顿？",
    summary: "慢一点，用停顿代替嗯啊",
    a_en: "Slow down slightly and pause at the end of each idea instead of filling gaps with um. A one-second pause sounds confident, while rushing makes listeners work harder. Record yourself to check your pace.",
    a_zh: "稍微放慢，在每个意思结束时停顿，而不是用 um 填满空白。一秒停顿听起来更自信，语速太快反而让听者费劲。录音回听检查语速。"
  },
  {
    q: "如何用英语自言自语练一整天？",
    summary: "把正在做的事说出来",
    a_en: "Narrate what you are doing: I am boiling water, now I am looking for a cup. Do it for ten minutes a day. Speaking to yourself removes the fear of being judged and builds automatic phrases.",
    a_zh: "把正在做的事说出来：I am boiling water, now I am looking for a cup，每天十分钟。自言自语没有被人评价的压力，能积累自动化的表达。"
  },
  {
    q: "英语单词总是记不住有什么办法？",
    summary: "间隔复习 + 在句子里用",
    a_en: "Review at growing intervals: ten minutes, one day, three days, a week. Say each new word in one sentence of your own, and link it to something you already know. Recognition without use fades fast.",
    a_zh: "按递增间隔复习：十分钟、一天、三天、一周。每个新词自己造一句话，并和已知内容挂钩；只认得不用，忘得很快。"
  },
  {
    q: "怎么用英语描述一个人的性格？",
    summary: "She's easygoing / He's quite reliable.",
    a_en: "Use adjectives plus a short example: She is easygoing, she never gets upset about small things. Reliable, patient, and organized are safe in interviews; shy and stubborn need care.",
    a_zh: "用形容词加一句例子：She is easygoing, she never gets upset about small things。面试里 reliable / patient / organized 比较稳妥，shy 和 stubborn 要慎用。"
  },
  {
    q: "如何用英语讲一个小故事？",
    summary: "先说时间地点，再讲冲突和结果",
    a_en: "Set the scene first: Last winter I was waiting for a bus in the rain. Then the problem, then what happened, then a short ending. Past tense plus time markers like then and after that keeps it clear.",
    a_zh: "先交代场景：Last winter I was waiting for a bus in the rain，再讲问题和经过，最后一句收尾。用过去时加 then / after that 这类时间词最清楚。"
  },
  {
    q: "怎么用英语讨论电影和音乐？",
    summary: "What did you think of ...? / The soundtrack is great.",
    a_en: "Ask What did you think of the ending? and give a reason for your view: I liked the soundtrack because it fit the mood. Recommend with You should check it out if you like thrillers.",
    a_zh: "问 What did you think of the ending? 并给出理由：I liked the soundtrack because it fit the mood。推荐时说 You should check it out if you like thrillers。"
  },
  {
    q: "怎么用英语在电话里留言？",
    summary: "Hi, this is ... Could you call me back?",
    a_en: "Say Hi, this is Lin calling about the order. Leave a short reason, your number, and a time you are reachable. End with Could you call me back when you have a moment? Speak slower than usual.",
    a_zh: "说 Hi, this is Lin calling about the order，简短说明来意、留号码和方便接听的时间，结尾说 Could you call me back when you have a moment? 语速比平时慢一点。"
  },
  {
    q: "英语中如何表达喜欢和不喜欢？",
    summary: "I'm really into ... / I'm not a fan of ...",
    a_en: "I am really into jazz and I am not a fan of loud parties are both natural. For stronger dislike use I cannot stand..., but keep it for casual company. Add a reason to keep the talk going.",
    a_zh: "I am really into jazz 和 I am not a fan of loud parties 都很自然；强烈反感可用 I cannot stand...，但只适合随意场合。补一句理由对话才好继续。"
  },
  {
    q: "英语告别时怎么表达祝福？",
    summary: "Take care / Have a good one / Safe travels",
    a_en: "Take care and Have a good one work any time. Before a trip say Safe travels, before a weekend say Have a great weekend, and for someone who is unwell say Get well soon.",
    a_zh: "Take care 和 Have a good one 随时能用；出行前说 Safe travels，周末前说 Have a great weekend，对方不舒服说 Get well soon。"
  },
  {
    q: "旅行中怎么用英语问景点门票？",
    summary: "How much is admission? / Is there a student discount?",
    a_en: "Ask How much is admission for adults? and Is there a student or senior discount? Also ask How long does the tour take? and whether photos are allowed inside.",
    a_zh: "问 How much is admission for adults? 和 Is there a student or senior discount? 再问 How long does the tour take? 以及里面能不能拍照。"
  },
  {
    q: "怎么用英语说等一下和马上回来？",
    summary: "Just a second / I'll be right back",
    a_en: "Just a second and Hang on a moment mean a very short wait. I will be right back means you are leaving briefly. Add a time hint when you can: Give me two minutes.",
    a_zh: "Just a second 和 Hang on a moment 表示稍等一下，I will be right back 表示你短暂离开。能估时间就补上：Give me two minutes。"
  },
  {
    q: "怎么用英语提出请求帮忙？",
    summary: "Could you give me a hand with ...?",
    a_en: "Ask Could you give me a hand with this box? or Would you mind helping me for a minute? Add why and how long: It will only take five minutes. Always follow with Thanks a lot.",
    a_zh: "问 Could you give me a hand with this box? 或 Would you mind helping me for a minute? 补上原因和时长：It will only take five minutes，最后别忘 Thanks a lot。"
  }
];
