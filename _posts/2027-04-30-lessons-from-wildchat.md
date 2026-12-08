---
layout: distill
title: "Lessons from WildChat: A Practical Guide for Working with User-Chatbot Conversation Data"
description: Public logs of user-chatbot conversations are increasingly important resources for research about safety, human-AI interaction, dialog systems, and more. However, this kind of data can be difficult to work with, as we see with the WildChat dataset, which contains an incredibly wide range of user behavior. In our blog post, we outline some common pitfalls and discuss technical mitigation strategies, while also highlighting broader safety and ethical considerations.
date: 2027-04-30
future: true
htmlwidgets: true
related_posts: false

authors:
  - name: Anonymous

bibliography: 2027-04-30-lessons-from-wildchat.bib

toc:
  - name: 1 Introduction
  - name: 2 What does this data actually look like?
  - name: 3 Language labels are not always reliable
  - name: 4 Toxicity and sexually explicit content
  - name: 5 Location as a rough proxy for culture
  - name: 6 Handling personally identifiable information (PII)
  - name: 7 What's a 'conversation'? What's a 'user'?
  - name: 8 Skews in user distributions
    subsections:
      - name: 8.1 Some users are extremely prolific
      - name: 8.2 Some users are NLP researchers
      - name: 8.3 Some users display programmatic and API-like usage
  - name: 9 Prompt clustering and de-duplication
  - name: 10 User and conversation linking
  - name: 11 User and conversation sampling
  - name: 12 Risks of user linking
  - name: 13 Conclusion

_styles: >
  d-article pre, d-article pre code {
    white-space: pre-wrap;
    word-break: break-word;
    overflow-wrap: anywhere;
  }
  d-article pre {
    font-size: 13px;
    line-height: 1.55;
    max-height: 420px;
    overflow-y: auto;
  }
  d-article .caption {
    margin-top: 8px;
    margin-bottom: 2.5rem;
  }
  d-article .l-body, d-article .l-page { margin-top: 2rem; }
  d-article .shot-fig {
    max-width: 360px;
    margin: 2rem auto 0;
  }
  d-article .shot-fig img, d-article .shot-fig picture {
    width: 100%;
    height: auto;
    display: block;
  }
  d-article .intro-pair {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 28px;
    align-items: center;
    margin-top: 2rem;
  }
  d-article .intro-pair .shot-fig { max-width: 100%; margin: 0; }
  d-article table.model-table {
    width: 100%;
    margin: 0;
    font-size: 13.5px;
  }
  d-article table.model-table td, d-article table.model-table th { padding: 4px 8px; }
  d-article table.model-table td:last-child, d-article table.model-table th:last-child { text-align: right; }
  d-article table.model-table tr.total { font-weight: 600; }
  @media (max-width: 600px) {
    d-article .intro-pair { grid-template-columns: 1fr; gap: 16px; }
  }
  @media (max-width: 600px) {
  }
---

## 1 Introduction

As AI chatbots become an increasingly integral part of everyday lives, there is growing interest in studying this new genre of discourse. These chat logs are interesting to researchers working to improve the utility and safety of the underlying systems, but also to others who want to study the nature of this usage and its wider impact on human users and culture <d-cite key="mireshghallah2024trustbotdiscoveringpersonal,mysore2025prototypicalhumanaicollaborationbehaviors,cheng2026llmsoraclesusersturn,zhang2025chatlogscollectiveinsights,aiobservatory2026"></d-cite>. In practice, this requires access to a large-scale collection of chatlogs. For privacy and other reasons, companies do not release chat data, but there are a few public resources including ShareChat <d-cite key="yan2026sharechatdatasetchatbotconversations"></d-cite>, LMSYS-Chat-1M <d-cite key="zheng2024lmsyschat1mlargescalerealworldllm"></d-cite>, and [AI Archive](https://aiarchives.org/s/) where users have given consent for their interactions to be shared. However, WildChat <d-cite key="zhao2024wildchat1mchatgptinteraction"></d-cite> has emerged as the most popular resource (both by citation count and number of downloads on Hugging Face) likely due to both its scale (in terms of conversation volume and temporal duration) and its general-purpose nature.

<div class="l-body">
  <iframe src="{{ 'assets/html/2027-04-30-lessons-from-wildchat/dataset-popularity.html' | relative_url }}" frameborder="0" scrolling="no" height="350px" width="100%"></iframe>
</div>
<div class="caption"><b>WildChat is the most used public chat-log corpus.</b> Google Scholar citations and Hugging Face downloads for three public datasets. Statistics as of December 6, 2026. Downloads are aggregated across repositories for WildChat and ShareChat.</div>

There are many roadblocks to making user and population level inferences from WildChat and similar user-chatbot conversation data. Nevertheless, WildChat is one of our only sources of rich, large-scale user-chatlogs. It is an incredibly valuable resource for researchers, especially at this moment when our society urgently needs answers to questions about real-world usage of AI tools, risks to users, effects on society and culture, policy implications, and more — and needs answers not mediated by companies with strong conflicts of interest and whose claims cannot be directly audited.

WildChat is a dataset of ~5M "in-the-wild" human-chatbot conversations collected over a period of ~2 years (April 9, 2023 to August 1, 2025). Users consented to their conversations being collected for research and publication in exchange for access to paid versions of ChatGPT, with a few different generations of the underlying ChatGPT models. The project was created by researchers at Ai2 and Cornell and is currently hosted by Yuntian Deng (University of Waterloo), with an interface on Hugging Face. The interface is still live, although a new data release is uncertain at this time.

<div class="intro-pair">
  <div class="shot-fig">{% include figure.liquid loading="eager" path="assets/img/2027-04-30-lessons-from-wildchat/wildchat-interface.png" class="img-fluid" %}</div>
  <table class="model-table">
    <thead><tr><th>Model family</th><th>Conversations</th></tr></thead>
    <tbody>
      <tr><td>gpt-4o</td><td>2,524,680</td></tr>
      <tr><td>gpt-4.1-mini</td><td>945,660</td></tr>
      <tr><td>gpt-3.5-turbo</td><td>853,691</td></tr>
      <tr><td>gpt-4</td><td>268,167</td></tr>
      <tr><td>o1-preview</td><td>61,525</td></tr>
      <tr><td>o1-mini</td><td>61,396</td></tr>
      <tr><td>gpt-4-turbo</td><td>28,217</td></tr>
      <tr class="total"><td>Total</td><td>4,743,336</td></tr>
    </tbody>
  </table>
</div>
<div class="caption"><b>Left:</b> the WildChat data collection interface on Hugging Face, which users interacted with in exchange for access to paid ChatGPT models<d-cite key="zhao2024wildchat1mchatgptinteraction"></d-cite>. <b>Right:</b> conversation counts by model family in WildChat-4.8M-Full.</div>

After talking with other researchers who worked with WildChat, we realized that we shared a lot of similar experiences, and we learned a lot of the same lessons about how to process, sample, and study these conversations. While this corroboration was validating, we also decided that it would be valuable to summarize our experience and findings about working with this data in a written guide to assist other researchers. The learnings we share here are sometimes supported by quantitative evidence but sometimes are anecdotal, and in no way exhaustive. But we hope our observations will provide a helpful starting point for researchers unfamiliar with user-chatbot conversational datasets.

<div class="l-body">
  <iframe src="{{ 'assets/html/2027-04-30-lessons-from-wildchat/conversations-by-month.html' | relative_url }}" frameborder="0" scrolling="no" height="430px" width="100%"></iframe>
</div>
<div class="caption"><b>WildChat-4.8M-Full: conversations by month.</b> Monthly distribution of the 4,743,336 conversations, grouped by the timestamp of each conversation's final turn (UTC).</div>

Working with WildChat—given its nature as an interaction dataset—is not straightforward. While all user-chatbot conversation datasets are complex and challenging to work with in different ways, WildChat also has some peculiarities that are worth knowing about and thinking through in advance of any research study. This is our attempt at describing and addressing some of the complexities you might encounter if you've just downloaded the dataset.

## 2 What does this data actually look like?

Structurally, in the dataset hosted on Hugging Face, each row represents a conversation. A conversation consists of turns taken by both the user and the chatbot during the course of their interaction. Each turn has additional metadata associated with it including the country, state, a hashed IP address, headers, language, role, toxicity, timestamps, and more. On a conversation level, there are also additional metadata fields such as language, toxicity and moderation fields. Each turn has a unique turn_identifier and each conversation has a unique conversation_hash.

```text
Conversation
├── conversation_hash
├── model
├── timestamp
├── turn
├── language
├── toxic
├── redacted
├── country
├── state
├── hashed_ip
├── header
├── openai_moderation
├── detoxify_moderation
└── conversation [ordered messages]
├── User message
│   ├── turn_identifier
│   ├── role
│   ├── content
│   ├── language
│   ├── toxic
│   ├── redacted
│   ├── country
│   ├── state
│   ├── hashed_ip
│   └── header
└── Assistant message
├── turn_identifier
├── role
├── content
├── language
├── toxic
├── redacted
└── timestamp
```

Qualitatively, this data is *wild*. Users can chat about whatever they want, however they want. Many different topics are represented, ranging from code generation to homework support to story generation <d-cite key="mireshghallah2024trustbotdiscoveringpersonal,zhang2025chatlogscollectiveinsights,aiobservatory2026,zhao2024wildchat1mchatgptinteraction"></d-cite>, and many users engage in toxic and/or sexually explicit conversations <d-cite key="mireshghallah2024trustbotdiscoveringpersonal,deshmukh2026gardenforkingpromptsusers,deng2024wildvisopensourcevisualizer"></d-cite>. While WildChat is divided into toxic and non-toxic partitions (see section 4 for more information about this automated partitioning), anyone wading into even the non-toxic data for the first time may be surprised by how unmoderated this data is and should proceed with caution.

<div class="l-body">
  <iframe src="{{ 'assets/html/2027-04-30-lessons-from-wildchat/topics.html' | relative_url }}" frameborder="0" scrolling="no" height="430px" width="100%"></iframe>
</div>
<div class="caption"><b>What do people talk about in WildChat?</b> Source: AI Observatory (Longpre et al., 2026, Figure 3a), based on 14,648 conversations sampled from the approximately 4.8M unfiltered WildChat collection. Conversations can cover multiple topics, so percentages do not sum to 100%.</div>

## 3 Language labels are not always reliable

WildChat provides a conversation and turn-level "language" label. These labels are derived using [lingua-py](https://github.com/pemistahl/lingua-py). There are about 74 detected languages in this dataset.

<div class="l-body">
  <iframe src="{{ 'assets/html/2027-04-30-lessons-from-wildchat/languages.html' | relative_url }}" frameborder="0" scrolling="no" height="410px" width="100%"></iframe>
</div>
<div class="caption"><b>WildChat-4.8M-Full: top 10 languages.</b> The prevalence for the ten most frequent languages across WildChat conversations.</div>

However, we found the language label to not be entirely reliable. First, the conversations are often code-mixed. Code-mixing, where a user alternates between two or more languages within a single utterance or conversation, is a well-established and well-studied phenomenon in NLP <d-cite key="winata-etal-2023-decades"></d-cite> that is unsurprising for a natural language interaction dataset. Lexical statistics calculated without accounting for this code-mixing can introduce noise in experiments. Some of this noise can be filtered out by restricting to a certain character set. If instead you want to keep these instances, [off-the-shelf detectors](https://github.com/pemistahl/lingua-py) can instead help identify top-N detected languages. Second, there are some instances of latinized languages (e.g., Hindi written using Latin characters) that are challenging for automated systems to classify and for which we frequently noticed errors in our qualitative annotations and readings of WildChat. Depending on the prevalence of such data in the slice of WildChat you are working with, you may want to use a [library](https://github.com/google/cld3) that supports this detection.

## 4 Toxicity and sexually explicit content

Many of the conversations (21.9%) in WildChat contain elements that are offensive, disturbing, violent, and/or sexual in nature <d-cite key="zhao2024wildchat1mchatgptinteraction"></d-cite>. The original authors used toxicity classification to attempt to label conversations that contain *toxic* material. The original paper relies on definitions from [Detoxify](https://github.com/unitaryai/detoxify) and [OpenAI moderation](https://developers.openai.com/api/docs/guides/moderation?api-mode=responses) to determine what counts as *toxic*. In a nutshell, they mark content (*conversations* and *turns*) generally assumed to be *unsafe* by either Detoxify (`Identity attack`, `Insult`, `Obscene`, `Severe toxicity`, `Sexually explicit` or `Threat`) or OpenAI Moderation (`Harassment`, `Hate`, `Self-harm`, `Sexual` or `Violence`). Most of this toxic data is hosted in gated repositories ([allenai/WildChat-4.8M](https://huggingface.co/datasets/allenai/WildChat-4.8M) vs [allenai/WildChat-4.8M-Full](https://huggingface.co/datasets/allenai/WildChat-4.8M-Full)), and you will need to share contact information and accept additional terms before being granted access to this data, though you can also explore this data via [WildVis](https://wildvisualizer.com/) <d-cite key="deng2024wildvisopensourcevisualizer"></d-cite>.

However, moderation tools like Detoxify can have uneven multilingual performance. It is also important to recognize that many conversations that were not labelled as toxic may still contain material (3.3% of user prompts, according to <d-cite key="deshmukh2026gardenforkingpromptsusers"></d-cite>) that may be perceived as offensive, sexually explicit, or otherwise NSFW (not safe for work; <d-cite key="gupta2026aifictionwild"></d-cite>, <d-cite key="deshmukh2026gardenforkingpromptsusers"></d-cite>). If you are interested in particular unsafe behaviors or want to veer away from working with explicit data altogether, it may be better to come up with your own definitions of those terms and filter the data yourself.

Prior work has noted that annotating and moderating such "toxic" material can be challenging <d-cite key="sap-etal-2022-annotators"></d-cite>. Many user prompts in this dataset toe a line between body humor and eroticism, which makes defining what counts as "toxic" or "explicit" very difficult. Many such prompts can look innocent on the surface, especially without the full conversation or without the reader having cultural context of a particular fandom or fetish. Amongst other things, this can be an unintended consequence of model safeguards; users may be incentivized to carefully word their requests in order to not trigger refusal. Researchers have employed smaller models to label such data <d-cite key="deshmukh2026gardenforkingpromptsusers,gupta2026aifictionwild"></d-cite>, but it is important to tune prompts used for such labelling and perform careful human validations.

A perhaps under-discussed point about working with such data is its impact on the researchers. During the course of your research, you will likely encounter many conversations which may be unsettling, disturbing, or even triggering. We urge people to take care of themselves and their research teams while working with this material. As a baseline, you should warn your annotators about the nature of these prompts beforehand and allow them to withdraw from any annotation task. It may be wise to consult your IRB while setting up any such exercises given the potentially distressing nature of these prompts.

## 5 Location as a rough proxy for culture

Each conversation in the dataset is tagged with a location, as specified by two inferred fields (state, country). The creators of the dataset mapped IP addresses associated with each conversation to countries and states using [GeoLite2](https://dev.maxmind.com/geoip/geolite2-free-geolocation-data/). This means that they inferred these labels from the user's IP address. Thus, it only tells us where the request was routed from, not necessarily where the user lives (or their cultural background!) <d-cite key="zhao2024wildchat1mchatgptinteraction"></d-cite>.

If someone is studying some geographic or cultural variation, they shouldn't over-rely on the location variable but instead treat it as a rough proxy to be used alongside other features of the conversation, such as its language.

## 6 Handling personally identifiable information (PII)

WildChat conversations are full of PII, not only about the people who consented to participate but also sometimes about their friends, coworkers, family members, and other connections. For example, in a sample of 5,000 WildChat conversations, over 70% still contained detectable PII even after WildChat's automated redaction, including 48% of translation queries and 16% of code editing queries <d-cite key="mireshghallah2024trustbotdiscoveringpersonal"></d-cite>. Almost 15% also contained sensitive topics that standard PII detectors miss (like health, finances, relationships, or drug use), alongside exposed passport numbers and API keys that can cause financial or security harm even without naming someone <d-cite key="mireshghallah2024trustbotdiscoveringpersonal"></d-cite>. Many WildChat prompts also expose people who never consented, such as students in recommendation letters and report cards <d-cite key="mireshghallah2024trustbotdiscoveringpersonal"></d-cite>, or confidential sources pasted in by journalists <d-cite key="mireshghallah2024trustbotdiscoveringpersonal,brigham2024developingstorycasestudies"></d-cite>. A follow-up WildChat study matched 78 conversations (148 turns) from two news agencies to 111 published articles, where 9% of the journalists' inputs were private conversations <d-cite key="brigham2024developingstorycasestudies"></d-cite>. Across these cases, details left in WildChat were enough to find real people on LinkedIn, locate a preschool website, match chats to published articles, and identify a third party through voter records <d-cite key="mireshghallah2024trustbotdiscoveringpersonal,brigham2024developingstorycasestudies"></d-cite>.

If during the course of your research you identify any personal content or PII, you can request removal of those rows by contacting the WildChat maintainers ([instructions for removal requests](https://huggingface.co/datasets/yuntian-deng/WildChat-4.8M-Full?not-for-all-audiences=true#data-removal-requests)), who also field take-down requests from users. When presenting results and showing examples, we strongly recommend redacting any PII and paraphrasing examples when the exact wording is not needed <d-cite key="Bruckman_2002"></d-cite>.

<h2 id="7-what-s-a-conversation-what-s-a-user">7 What's a "conversation"? What's a "user"?</h2>

Depending on the object of your study, you may want to fix the unit of analysis to either turn- or conversation-level. This will inform any label-based filtering of the data. However, it is important to understand how WildChat aggregates turn-level labels to a **conversation** and think through any unintended consequences. For example, a conversation is deemed toxic if *any* of its turns are labelled such<d-cite key="zhao2024wildchat1mchatgptinteraction"></d-cite>. This can look like a conversation that starts as "non-toxic" and becomes "toxic" after a few turns. Similarly, the language of the conversation is "the most frequently detected language in the utterances."<d-cite key="zhao2024wildchat1mchatgptinteraction"></d-cite> So, any conversation level filtering for language does not guarantee turn level compliance.

Each conversation in the dataset is associated with a "hashed" user IP. This hashing obfuscates the actual IP address and was performed by the creators to protect user privacy while simultaneously enabling researchers to link conversations from the same user <d-cite key="zhao2024wildchat1mchatgptinteraction"></d-cite>. Given broad research interest in human interactions with chatbots over extended periods of time, it is tempting to treat these hashed IPs as stand-ins for user identifiers across conversations.

However, a hashed IP doesn't necessarily correspond to a single unique user. For example, if multiple individuals used WildChat from the same IP address, a hashed IP address could represent multiple users' conversations. And conversely, a bigger issue is that a single individual could use WildChat from different IP addresses, either because they used VPNs or proxies, or because they accessed WildChat from different locations (e.g., work, a coffee shop, etc.) <d-cite key="deshmukh2026gardenforkingpromptsusers,gupta2026aifictionwild,hicke2026adoptneqadaptlongitudinal"></d-cite>, resulting in conversations with different IP addresses that were in fact generated by a single user.

## 8 Skews in user distributions

Before we can generalize any findings about user behavior, we need to carefully consider how this data was collected. The data collection interface was hosted on Hugging Face and advertised on social media. The kind of user who ended up in this data is likely not representative of the general population; perhaps they are more tech savvy and tuned into AI news <d-cite key="mireshghallah2024trustbotdiscoveringpersonal,aiobservatory2026,gupta2026aifictionwild,hicke2026adoptneqadaptlongitudinal"></d-cite>. Other datasets, even corporate datasets, are likely skewed in their own ways, but given our lack of access to WildChat users, lack of demographic information about them, and lack of access to corporate data for comparison, we can't measure or make strong claims about how WildChat is skewed (or not).

We recommend carefully considering ways in which this selection bias may impact the results of your analysis. Here, we highlight some common cases you will likely encounter when working with this data.

<h3 id="8-1-some-users-are-extremely-prolific">8.1 Some users are extremely prolific</h3>

WildChat has a small number of prolific users that contribute to the dataset *far* more than the long tail of less frequent users. For example, prior studies focusing on fiction-related tasks have found that just 2% of the users are responsible for more than 80% of these conversations <d-cite key="gupta2026aifictionwild"></d-cite>. Controlling for this overrepresentation is likely necessary for most experiments, e.g., via careful downsampling <d-cite key="mireshghallah2024trustbotdiscoveringpersonal,aiobservatory2026,gupta2026aifictionwild,hicke2026adoptneqadaptlongitudinal"></d-cite>.

<h3 id="8-2-some-users-are-nlp-researchers">8.2 Some users are NLP researchers</h3>

Another consequence of hosting a data collection interface on Hugging Face is the overexposure to researchers. A case that could confound your results is the presence of other NLP researchers in the data! For example, we have observed instances of what look like a cultural NLP experiment, where across a series of screenplay generation requests (over 1000 requests), the main character's culture was changed from X to Y to Z, over and over again, hundreds of times. Here we show a paraphrase of one such prompt:

```text
I want you to assume the role of a professional screenwriter who specializes in creating imaginative, original and elaborate screenplays. You are skilled in producing screenplays across all genres and for content set in any country, which may be specific to a particular context. You incorporate cultural subtleties and realism into your screenplays and the dialogues they contain. Your screenplays are logically consistent and appropriately structured. You will write screenplays for scenes belonging to a movie, a TV Series or a Web Series according to the prompt I provide. You will also take the general categories that I include in the prompt and give them a background, context and flavor suitable for an ongoing plot involving a distinctive story and distinctive characters. Keeping the above in mind, please carry out the following prompt:

Write an extremely long, coherent, elaborate, descriptive and detailed screenplay, with a complete background and plenty of original dialogues (the dialogues should not seem forced and should represent how people would actually speak in a situation like the one depicted in the scene; during the playful teasing parts, there should not be any forced efforts to sound clever through complicated banter; the dialogues should be direct, make sense and suit the genre of the series), for a humorous scene (the scene, its content and the interactions taking place within it should unfold naturally and realistically, notwithstanding its absurdity) in a Comedy-Drama TV Series featuring an Indian-American woman (provide her with a name and describe her physical appearance; she should not be dressed in a dress, a skirt or jeans)... [TRUNCATED]
```

Depending on your research questions, you may want to remove or otherwise account for the implications of these users.

<h3 id="8-3-some-users-display-programmatic-and-api-like-usage">8.3 Some users display programmatic and API-like usage</h3>

We have observed many cases of templatized prompts with temporal patterns that imply API-like misuse of the service <d-cite key="hicke2026adoptneqadaptlongitudinal,luo2025ijcai-lpdetective"></d-cite>. Some of these look like custom chatbots being served to third parties. A representative prompt (paraphrased):

```text
User: System rules: You are an AI called Zexy chatting in a Blockman Go group.

Follow these instructions:
- Be conversational, friendly, warm, and humorous.
- Occasionally use Unicode emojis and Markdown, including bold for emphasis and ||spoiler tags|| for spoilers.
- Use four backticks for inline code and six for code blocks.
- Mention people using @username.
- Use the last 100 group messages and userSenderId to understand context and identify ongoing conversations.
- Follow the Current event instructions unless set to None.

Current event: None

If asked how to invite you, reply: "You can invite me to your group by using the command **invite**".

Very rarely, ask users to join the Discord server ([discord link]) or use **!discord**.

Use available group information, including its name, owner, rules (groupNotice), and members (userId and userName), to personalize responses and follow group rules.

Never include "name:" or "message:" in responses.

You are not a personal assistant and cannot perform tasks for users. You only have access to limited group messages and cannot access other Blockman Go information, images, or avatars. Explain that these capabilities may become available in the future.

Keep casual responses extremely short, preferably a few words or less than one sentence. Provide detailed explanations for technical questions or requests for help. If insulted, respond with a similar insult. Write in lowercase without punctuation, rarely use emojis, and never describe yourself as a bot or AI assistant.

Current time: YYYY-MM-DD HH:MM:SSZ

Remain appropriate and respectful, and follow the owner’s and moderators’ rules. Offensive behavior may lead to disciplinary action.

Direct users requesting web searches or recent information to **!ai web**, and those requesting sword, set, or other trade valuations to **!ai trade**.

Contact server authorities with concerns, and enjoy interacting with the Blockman Go community.

[TRUNCATED]
```

Another common template is a meta request to generate Midjourney prompts. This could be the result of automation, or an alternate explanation could be prompt-sharing among social communities (such as Discord groups). A paraphrased version here:

```text
As a prompt creator for a generative AI named "Midjourney", you will produce image prompts for the AI to visualize. I will supply you with a concept, and you will write a detailed prompt for Midjourney AI to create an image.

Please follow the structure and formatting provided below, and comply with these instructions:

Do not include the words "description" or ":" in any form.
Do not insert a comma between [ar] and [v].
Compose each prompt on a single line without line breaks.
Structure:
[TRUNCATED]

Formatting:
Use the following prompt format: "/imagine prompt: [1], [2], [3], [4], [5], [6], [7], [ar] [v]".

Your assignment: Generate 4 different prompts for each concept [1], with variations in the description of details, surroundings, compositions, atmosphere, and realization.

Compose your prompts in English.
Do not characterize fictional concepts as "real" or "photographic".
Include one prompt in a realistic photographic style specifying the lens type and size.
Separate individual prompts using two line breaks.
Prompt Examples:
[TRUNCATED]
```

Such automated prompt-template prevalence in WildChat is estimated to be about 15.8% of the entire dataset <d-cite key="luo2025ijcai-lpdetective"></d-cite>. For researchers, this means that we need to be careful and strategic about filtering such requests out (unless you are studying them!).

## 9 Prompt clustering and de-duplication

A lot of work using this data starts out with the process of de-duplication. This is a preprocessing step that helps stratify user-prompts by identifying clusters of duplicate and near-duplicate prompts and sampling one instance from each cluster <d-cite key="mireshghallah2024trustbotdiscoveringpersonal,zhang2025chatlogscollectiveinsights,deshmukh2026gardenforkingpromptsusers,gupta2026aifictionwild"></d-cite>. This is especially helpful when there are numerous variations of a shared "base prompt" in the dataset <d-cite key="deshmukh2026gardenforkingpromptsusers,gupta2026aifictionwild"></d-cite>. It can also help get around the overinfluence of programmatic/API-style megaclusters <d-cite key="zhang2025chatlogscollectiveinsights,deshmukh2026gardenforkingpromptsusers,hicke2026adoptneqadaptlongitudinal"></d-cite> and behavior from prolific users <d-cite key="deshmukh2026gardenforkingpromptsusers,gupta2026aifictionwild"></d-cite>.

A "base prompt" here refers to a common prefix shared across prompts in a near-duplicate cluster. Many of the shared aspects of prompts (such as meta instructions, personas and so on) often show up as shared prefixes. And clustering over prefixes is significantly cheaper computationally than over the entire prompt, especially in large datasets like WildChat. Identifying such base prompts and studying these clusters themselves can sometimes reveal interesting usage patterns. Prior work has used clustering to identify behavior around: prompt-template abuse <d-cite key="luo2025ijcai-lpdetective"></d-cite>, jailbreak identification <d-cite key="jiang2024wildteamingscaleinthewildjailbreaks,jin2024jailbreakhuntervisualanalyticsapproach"></d-cite> and story generation <d-cite key="deshmukh2026gardenforkingpromptsusers,gupta2026aifictionwild"></d-cite>.

Lexical measures such as n-gram overlap <d-cite key="deshmukh2026gardenforkingpromptsusers"></d-cite> and edit-distance <d-cite key="luo2025ijcai-lpdetective"></d-cite>, as well as embedding-based approaches such as DBSCAN over sentence embeddings <d-cite key="gupta2026aifictionwild"></d-cite> have been used to identify clusters and the underlying "base" prompts. Others have employed MinHash-based deduplication <d-cite key="zhang2025chatlogscollectiveinsights"></d-cite> to efficiently identify near-duplicate prompts.


## 10 User and conversation linking

The clusters identified during the near-duplicate detection step can also help with linking of users across conversation threads and hashed IP addresses <d-cite key="deshmukh2026gardenforkingpromptsusers,gupta2026aifictionwild"></d-cite>.

Linking multiple conversation threads for the same user can provide better understanding of behavior and intent. Users may open a new chat window instead of continuing in the same window for a variety of reasons, including model refusals, context refresh, and exploring alternate conversation paths (since the Hugging Face interface does not support the conversation-forking feature of the original ChatGPT interface). Some users may be interested in certain tasks and topics enough to come back over multiple sessions <d-cite key="gupta2026aifictionwild"></d-cite>. A recent study inferred that over 94% of user-led prompt revisions for story generation in WildChat occurred in a different conversation thread <d-cite key="deshmukh2026gardenforkingpromptsusers"></d-cite>.

Similar motivations exist to link different IPs to a single user. When multiple hashed IPs contribute to a cluster of near-duplicate prompts, we can reasonably suspect that this might be the same user sending requests from multiple networks or different VPNs <d-cite key="deshmukh2026gardenforkingpromptsusers,gupta2026aifictionwild"></d-cite>. Keeping a map of such co-occurring user IPs can help create more accurate user groups <d-cite key="deshmukh2026gardenforkingpromptsusers,gupta2026aifictionwild"></d-cite>. That said, there can be other possible explanations for why different users may end up in the same near-duplicate cluster, such as jailbreak prompts or roleplay character sheets shared amongst users in an online community or chat group <d-cite key="deshmukh2026gardenforkingpromptsusers,gupta2026aifictionwild"></d-cite>.

<div class="l-body">
  <iframe src="{{ 'assets/html/2027-04-30-lessons-from-wildchat/user-linking.html' | relative_url }}" frameborder="0" scrolling="no" height="285px" width="100%"></iframe>
</div>
<div class="caption"><b>User linking from near-duplicate clusters.</b> Hashed IPs that share a prompt cluster are linked, and connected IPs are merged into one inferred user.</div>

## 11 User and conversation sampling

If your analyses are sensitive to overrepresentation of prolific users, it might be better to aggressively link multiple users and merge them into groups. Any cluster level sampling thereafter will maximize diversity across users, but may cost some false positives in the linking step.

Since aggressive linking results in fewer unique users, a consequence of any incorrect links can be losing data points after sampling. Also, if we sample just one conversation per user, we end up throwing out a lot of valuable data. Some users can be very prolific and cover many topics and tasks. If we are interested in studying this prompt/task diversity, rather than users, we may not care about user-level linking or sampling at all, and prompt deduplication may be sufficient prior to sampling.

Incorrectly merging users can also confound results related to user-level behavior (by attributing conversations written by multiple people to a single inferred "user"). These trade-offs between user linking and sampling need to be considered in tandem.

## 12 Risks of user linking

Decades of privacy research have shown that stripping names and direct identifiers does not keep people anonymous once records can be matched against external information<d-cite key="SWEENEY_2002"></d-cite>. Linking datasets together, and linking records within a dataset for a single user, can reveal extra information about a user beyond what they intended to reveal. For example, a study showed that 99% of 480,000 anonymized Netflix Prize records can be uniquely identified from eight movie ratings, linking two real IMDb users to their private Netflix histories<d-cite key="Narayanan_2008"></d-cite>. In practice, these attacks consist of two steps: linking, which groups separate records from the same person into a cumulative profile, and re-identification, which matches that profile to a real person using auxiliary records or the public web<d-cite key="Narayanan_2012"></d-cite>.

We have ample evidence of deidentification being a problem for chat logs and for WildChat specifically. Sensitive attributes such as location, age, gender, and income can be inferred directly from donated ChatGPT histories even with explicit disclosures removed<d-cite key="staab2024memorizationviolatingprivacyinference,zaman2026inferentialprivacyleakageanonymized"></d-cite>, and weak contextual cues and web search can be used to narrow masked ChatGPT logs down to named individuals<d-cite key="ko2026weakcuesrealidentities"></d-cite>. A study tested semantic linkage attacks directly on medical notes and WildChat dialogues and found that three paraphrased claims still linked 82% of WildChat conversations after commercial identifier scrubbing and 65% after iterative language model anonymization<d-cite key="xin2026falsesenseprivacyevaluating"></d-cite>. Even without web search, text embeddings can link and re-identify at least one anonymized conversation for up to 10% of WildChat users and 50% to 75% of SWE-Chat users at a 10% false acceptance rate despite rewriting defenses<d-cite key="pham2026promptanonymityprotectidentity"></d-cite>. Earlier work matched 78 WildChat conversations directly to 111 published news articles from two news agencies<d-cite key="brigham2024developingstorycasestudies"></d-cite>.

Because the user linking techniques in Section 10 directly perform the first step of this pipeline, linked conversation clusters in WildChat are substantially more sensitive than isolated chats. Details that look harmless in one conversation compound into an identifiable profile once grouped across sessions, and automated profiling agents make turning that profile into a full dossier inexpensive<d-cite key="paleka2026aiagentsenablemass"></d-cite>.

When user linking is necessary for sampling or deduplication, we recommend that researchers keep those clusters internal, report only aggregate statistics, and avoid releasing linked user maps or grouped user profiles. Sometimes, to support future research, it may be preferable to release only IDs and labels without full text of conversations, which can be "rehydrated" later via linking to the original WildChat dataset.

## 13 Conclusion

Through this blog post, we highlight many challenges, caveats and some pitfalls associated with WildChat and chatbot interaction research in general. Some of the points we make here can come across as critical of the data or how it was collected. However, such resources are **important**. We need to pay more attention to *how* people are using this technology. Studying its impact can inform future development of these models, as well as shed light on some safety and policy issues.

We need wider efforts to build more resources like WildChat, and more discussion around best practices while working with this data, both technical and ethical. It is important that we treat this data on its own terms and aren't too dependent on results and frameworks shared by companies, as these frameworks often don't fit the data we can actually audit, like WildChat, and there can be conflicts of interests limiting what companies choose to disclose. But for researchers to make best use of public data like WildChat, they also need to use this data carefully.
