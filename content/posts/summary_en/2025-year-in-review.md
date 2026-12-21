---
title: 2025 Year in Review
description: 2025 Year in Review
---

# 2025 Year in Review

> 2025 was definitely one of the most painful years of my life so far. I tried doing research, and it didn't go well. I tried to get a high GPA, and failed at that too. I kept failing to exercise, kept getting sick, wasn't in a good state, and kept draining myself from the inside. Maybe it counts as progress that I didn't fall apart after so many failures—though that might just be because I've gone numb... I socialized briefly with a lot of people and found that the ones I met were pretty awful, so if there was nothing to say I just blocked/deleted them.

Below, I'll try to recall the year through a few soul-searching questions.

> [!QUESTION] \- 2025: What were the three most meaningful things I gained?
> 1. Passion for Linux Exploration (Now NixOS)
> 2. First Step into Scientific Research (demystifying it / learning the basics)
> 3. Yuri novels/comics/TV/OVA/gal/audio dramas (yuri audio dramas truly reign)

> [!QUESTION] \- 2025: What were the three worst moments?
> 1. Tried to become an extrovert for the second time and found I was still running into awful people
> 2. Personal assessment:
>
>    > [!note]- Personal assessment
>    >
>    > ```
>    > SSBmZWx0IHRoYXQgdGhlIHRlYWNoZXJzIGFyb3VuZCBtZSB3ZXJlIGFsbCBpbmNvbXBldGVudCBhbmQgdGhhdCBJIGNvdWxkIGxlYXJuIG5vdGhpbmcgZnJvbSB0aGVtLg==
>    > ```
>
> 3. Found out a subject I was confident about got a low score and was left speechless

My year-end summaries almost always follow the same steps: first a review and recap of the past year, then a look ahead to the new year with flags I'll almost certainly fail to achieve. This year is mostly the same, except I want to start from a few points that left a deeper impression.

- [x] Elegant Linux
- [x] More Coding
- [x] Dancing Yuri
- [x] Nice Games
- [x] Twenty, still wrestling with myself
- [x] The trip to Orange Isle
- [x] Being lost about the way forward
- [x] Statistics/Math Theory Learning
- [x] Book of Friends

## Elegant Linux

### Know about Linux

My acquaintance with Linux probably began with idle chats with classmates in high school. Back then I was firmly set on an academic research path and had little interest in computers beyond algorithms, so I never looked into it much. It wasn't until sophomore year that I developed a desire to understand Linux, because I was hugely interested in LLM/ML/DL at the time. That interest pushed me to learn how to use GPUs and servers for code simulation and model training, and once you get into that, it's hard not to mention Linux. I happen to be the kind of person who likes reinventing wheels and poking at how things work, so I naturally started with some basic shell commands and simple logic.

Speaking of which, it's worth a digression. At first I only liked learning algorithms—taking courses like CS50x/CS61ABC—and in sophomore year I set up my own blog. But I knew next to nothing about tools like WSL/Docker/VMs. It was only later that I realized using Linux could greatly optimize the performance of this machine and simplify my life to a large extent (at least I got control over almost the entire computer). So by the end of 2025 I had basically moved all my work onto NixOS (the Linux distro I currently use).

### Learn to Use Linux

My use of Linux matured gradually while I was dealing with distributed systems. Strictly speaking, it was only in the second half of this year that I became reasonably familiar with the command line and could basically solve all the problems I ran into on my own, instead of watching videos and the like.

From doing the distributed systems labs, it was pretty obvious that the people around me were terrible at hands-on computer work. Many of them couldn't use the command line at all, nor search tools to learn on their own and fix bugs; you could basically say they were about as clueless as it gets (a beginner is someone who knows nothing but knows where to find answers, not a giant baby who knows nothing at all). Only then did I feel that computer science education in China is a complete mess. The teachers I'd met before would actually incorporate popular American textbooks and adapt foreign courses, but the teacher I got in junior year was truly beyond words.

> For people who like tinkering, Linux is an inexhaustible treasure trove. You can lose yourself in beautifying your desktop, or of course try every way to dig into the kernel; you can create the tools you use from scratch through code.

As for installing and configuring Linux, you could say I caught a good era. I can easily install almost any well-known distro through a GUI, and there are almost no bugs to fix. If the input method blows up or the hardware drivers blow up, it's almost always because I'm not using the latest tutorials and docs. Even Tencent Meeting got a native Linux version this year (solving the screen-sharing problem that had plagued me for ages; before, I had to rely on another project, and that project got archived this year too).

You could say Linux is a ~~toy~~ operating system that can genuinely shock a person. I can almost make this assertion (though I personally don't like assertions): if someone has zero interest in how Linux works or in tinkering with it, their curiosity about CS is basically very low, and I can't imagine what it's like for them to work in a CS-related field (in fact, a lot of the CS students around me will probably graduate without knowing what GitHub is or what Linux is—like that "Who is Adam?" line from NIPS).

> [!info] Some thoughts on operating systems
> I don't know if anyone else feels this way, but reinstalling your OS is a great way to figure out what the center of your life is. Reinstalling means formatting your drive (even if only part of it); you really do personally kill every file on that drive with your own hands, turning them from living information into meaningless sequences of 0s and 1s. I've reinstalled my system about three or four times (not counting failed attempts), and it gives me a good grasp of my current workflow. I no longer agonize over whether to keep software I rarely use.

Here are some of the tools in my workflow for reference, and to make future organizing easier:

+ Obsidian
+ VS Code (LaTeX and Python)
+ Clash/V2RayN
+ qq/wechat/wemeet/feishu
+ Conda
+ mpv
+ Steam(Slay the Spire)

### Thinking About More Linux

Mainly, I should focus on the following areas:

1. Install Arch Linux once to get a taste of the traditional "I use Arch, btw"; I can use one of my existing drives, and ideally also try CachyOS for its silky-smooth gaming and to experience the AUR
2. Install several desktops and switch between them—probably Hyprland/Niri/KDE/GNOME
3. Try packaging something for Nix myself
4. Learn the Nix language more deeply, though I actually don't think there's any must-learn reason for this language unless you're doing deep applications

As for why I want to install Arch Linux once, the reason is simple: Arch Linux's wiki and packages are extremely well done, and its philosophy is quite radical. I'm curious too—though personally I don't like that unstable feeling, which is why the system I use now is NixOS (u1s1, if you accidentally blow up your computer, reinstalling it only costs you the time of running sudo nixos-rebuild switch and the time to open your proxy software or configure domestic mirrors).

As for multiple desktops, that's easy to understand too—I'm all about how things look, and visuals matter to me. Items 3 and 4 are things you have to do if you want to participate deeply in this community.

> Currently using the 3N desktop: NixOS+Niri+Noctalia

## More Coding

I coded a lot this year, learned plenty of novel technologies, and gained some basic understanding of programming for problem-solving and development. I also picked up some sense of the engineering details in academic paper code—there's really a lot going on under the surface. Thinking about it, it mostly comes down to having looked at many projects and finding that almost all of them are inseparable from Rust, including Material for MkDocs, which I used before (and still use), moving to the new Rust-built Zensical (the reason I didn't migrate quickly is mainly that some basic features aren't complete yet, like the blog system; once it's developed enough I'll probably move everything over).

Then some basic reflection—this year I mainly worked with the following:

+ Reproducing top-conference papers with torch
+ Started using uv
+ Learned how to use GPUs on Kaggle and some details of core usage (like weird deadlocks)
+ Wrote JavaScript/HTML/CSS/Java and the like
+ Algorithm problem practice, mainly Codeforces/LeetCode

I joined a Kaggle competition and got a basic idea of how to optimize performance and grind models, though I think that competition was still a bit hard for beginners, since performance gains were slow and there wasn't much new to try with models and algorithms.

Below is a gold medal I briefly held in one competition, from a lucky seed plus someone else's baseline design. It got knocked out quickly, but I was still happy.

![Kaggle-medal](https://img.eurekaimer.icu/20261018100053-0015.webp)

I took part in a yuri-themed Codeforces weekly contest and did fairly well. I don't know why, but every time I do one of these contests, the problems test algorithms I've just been taught—I suspect the problem-setting pace is somehow tied to the course pace:

![CFyuri](https://img.eurekaimer.icu/20261018100053-0002.jpg)

![CF-RANK](https://img.eurekaimer.icu/20261018100052-0008.webp)

## Dancing Yuri

Once again I read a huge amount of yuri this year—novels, manga, TV, galgames, audio dramas, and more. It was a year full of discoveries.

### The Year of Chinese Yuri

> Your streamer here used to dislike Chinese yuri; it felt rather abstract, didn't hit the spot, and lacked the fresh, youthful feel of Japanese yuri. But recently I've read quite a few excellent works and realized I was dead wrong—there's still plenty worth studying!!!!

Roughly listed as follows:

+ 她的山，她的海 — a clean campus story, my absolute favorite
+ 帮我拍拍 — the origin of the 拍拍 universe
+ 希望你真的很快乐 — sweet
+ 晚潮 — the wild duo
+ 都什么年代了啊 — super battle of wits; one of my absolute favorites
+ 飘飘 — an absolutely peerless smut-master's bittersweet story
+ 桃李不言 — younger partner + taboo
+ 今日离港 — when are you leaving?
+ 我亲爱的法医小姐 — this one isn't really my thing

In short, lcc's dynasty has arrived. 七小皇叔 really knows how to write—I love it so much!!!

> Besides the original novels, you can also check out the audio dramas. The CVs in them are really good at acting—I love them!

### 周次

I remember clearly that I came across 周次 during last year's summer break and finals, and then I couldn't stop. I finished it in about three days and even reread it this semester. It's so delicately written and ~~twisted~~ delicious. The only flaw is that the confession doesn't happen until chapter 397. Do you know, 宇田羽佐, you're really going to be writing 周次 for the rest of your life! The back-and-forth after that drags on far too long. I still hope the author can be a bit more diligent—after managing the basic one chapter a week, learn to do one chapter a day. Go look at the yuri typewriter next door; one person updating three series is faster than you...

**Miyagi the cat is biting people—**

![Miyagi the cat](https://img.eurekaimer.icu/20261018100053-0000.jpg)

**I really like this aquarium one; for this part you can also pair it with the [audio drama](https://www.bilibili.com/video/BV1shegzrEAp/?spm_id_from=333.337.search-card.all.click&vd_source=483c12ed150608294868953a0c6e7078) and enjoy**

![Aquarium date of the little couple](https://img.eurekaimer.icu/20261018100052-0002.jpg)

The brave and passionate Ms. Sendai absolutely must stay together with Miyagi the cat for a long, long time😭

### The Great Blue Bird

This work is so great that I had to give it its own heading just to praise it!!!

「神様、どうして鳥籠の開け方を教えてくれたの？」

I absolutely love Liz and the Blue Bird. Its emotions are delicate, the animation meticulous, and the direction and music are almost all on point. I also really like both protagonists' personalities. The feeling of both being Liz and being each other's blue bird is very hard to portray accurately, but Naoko Yamada pulled it off (ten thousand words on why Naoko Yamada is a god!).

The story itself is fairly slice-of-life (also Kyoto Animation's strength), mainly showing the emotional conflict and mutual probing between two girls. I personally really like Nozomi Kasaki. I think anyone with a persistent pursuit can appreciate the importance of talent and the bitter feeling of not being able to catch up. If the person with more talent is your close friend, it's even more painfully hard to say; it's difficult to praise them without any resentment—similar to Satoshi Fukube and his friend Houtarou Oreki in *Hyouka* (only now do I realize that's also KyoAni). The database can't provide an answer, so he starts "expecting" those around him to achieve it, but when they actually do, he feels a bit unwilling.

Maybe one day I'll write fanfic for the blue bird to introduce others to the Liz and the Blue Bird I see.

> Wishing I could learn to draw—I want so badly to capture that feeling.

Here are a few beautiful shots from the blue bird.

![The best four girls of Minami](https://img.eurekaimer.icu/20261018100050-0012.webp)

![Patting the little homebody's head](https://img.eurekaimer.icu/20261018100051-0010.webp)

![One of my favorite iconic scenes](https://img.eurekaimer.icu/20261018100054-0037.webp)

![My VS Code wallpaper](https://img.eurekaimer.icu/20261018100054-0035.webp)

![I love you, so please leave me](https://img.eurekaimer.icu/20261018100050-0023.webp)

I'd like to write a dedicated review of Liz and the Blue Bird later to savor and analyze it (hole dug, in progress).

### Exploring Japanese Yuri

Mainly doing some archaeology around Houbunsha.

+ Machikado Mazoku
+ Puella Magi Madoka Magica
+ Strawberry Panic
+ Maria-sama ga Miteru
+ 恋人不行
+ Still haven't finished the aquatic one
+ Laid-Back Camp

## Nice Games

Below is a summary of this year's games. Overall they were all pretty good; some were pirated, so their playtime wasn't counted. Sigh, ever since I built this PC, my playtime has been rising with the tide.

![Game life](https://img.eurekaimer.icu/20261018100051-0003.jpg)

Slay the Spire needs no introduction—it's the best game in my heart. Then there's 魔法少女的魔女审判, a very popular Danganronpa-like game with a yuri theme. The little blue girl is even more popular than the two protagonists, and I like her a lot too. The second playthrough is really good. I don't think the plot holds up to much scrutiny, but for the music and art's sake, I'll forgive it.

Then CS2. Nobody told me playing CS after building a PC would be this good. I got hopelessly addicted to aim training. The game is just too fun—simple (in rules) and addictive—and there are so many matches to watch. It's an incredibly exciting game.

As for Silksong and Hollow Knight, of the former I can only say the dev team has gotten lost in their own art. Of course I still think the production is very good, but compared with the latter's smoother transitions, there's still a gap, no? Depends on personal taste. Then there's Celeste—I love parkour, even though I'm terrible at it.

Then I played a lot of galgames—the kind that definitely can't be streamed, probably. They were still fun, but I personally find this text-heavy format a bit tough: there's so much text that I can't finish one in a single sitting, and if I play in separate sessions I forget what happened before (what a genius).

## Twenty, Still Wrestling with Myself

I basically spent a birthday by myself, sorted out some threads, and made more plans and arrangements for my future life. For more, see another [blog post](https://www.eurekaimer.icu/blog/posts/summary/wrestling-with-myself/).

![yui-birthday](https://img.eurekaimer.icu/20261018100050-0022.webp)

## The Trip to Orange Isle

> One person you cannot avoid when talking about modern China is surely the Teacher. With his profound thought and great personal charisma, he influenced generation after generation of young people, including me. He said we are the sun at eight or nine in the morning; he said intellectuals must learn through practice; he also said all reactionaries are paper tigers. I'd always been fascinated by his statue on Orange Isle, so after finals ended I happily set off (extremely excited). For me it was a precious pilgrimage.

Below I'll give a travelogue-style summary of the Changsha trip. I originally thought about writing a separate post, but then I thought it over: this was also a very important moment in my year, and I didn't want to gloss over it as just another trip, so I simply put it in the annual review.

Thanks to [Meraki](https://meraki111.netlify.app/) for hosting me on this Changsha trip—it would have been even better if he hadn't taken me mountain climbing. A very cute guy who looks like Faker (🤫).

### Climbing the Mountain

In the morning I first went with my junior to look around Central South University. I didn't take many photos because we were on an e-bike the whole time. One thing I really felt was how big it is—much bigger than Nankai. They actually managed to run three campuses in one place, and each campus felt about as big as Balitai. It's good to have money—

Then we crossed Yuelu Mountain to get to Hunan University. Damn it, 小灯 talked me into climbing the mountain. It wasn't very high, but it had some slope to it, so much that halfway up my legs started shaking. Fortunately I made it to the top alive. Young people really do have too much stamina; I should have waited a year until I'd recovered some strength before having him climb with me.

![Climbing the mountain](https://img.eurekaimer.icu/20261018100051-0000.jpg)

Then in the afternoon we basically found a place to eat, went to an internet cafe to play CS, and strolled very leisurely to Orange Isle.

### **Meeting the Teacher!!!**

![teacher](https://img.eurekaimer.icu/20261018100054-0023.webp)

Below are photos taken on Orange Isle. My photography skills are terrible, but the statue is so well sculpted that it looks good from any angle:

![Orange Isle](https://img.eurekaimer.icu/20261018100050-0000.jpg)

And a photo with the Selected Works of Mao.

![Photo with Selected Works of Mao](https://img.eurekaimer.icu/20261018100053-0001.jpg)

That counts as completing one of the main goals of this Changsha trip, and I was very happy. btw, in the evening 小东西 and I found a Hunan restaurant and ate a bit (I privately think it wasn't very spicy, and the flavor wasn't as good as what I've had in Tianjin—feels like Changsha's Hunan food isn't very authentic, bushi). On the road I noticed there's a Chayan Yuese every 50 meters.

Then there's the merch-store exploration I do in every city:

### Merch Store Exploration

Naturally I really wanted to find yuri merch in the stores, but given the circumstances in this country it was really hard to find any. It was also getting late, and I only happened to find a photo-op board left over from a pop-up event that had already ended.

![A little happiness](https://img.eurekaimer.icu/20261018100054-0001.jpg)

Besides that, there were a few small hauls:

![](https://img.eurekaimer.icu/20261018100054-0000.jpg)

![](https://img.eurekaimer.icu/20261018100052-0001.jpg)

I found the manga for a scene I really loved at the time.

![](https://img.eurekaimer.icu/20261018100051-0001.jpg)

Let's just say my thoughts are a bit lively—I write wherever my mind goes. Because I was still waiting for grades while writing this, I started thinking again.

## Lost About the Way Forward

Quite a few grades have come out by now, and one of them is extremely bad—almost certainly the worst grade I've gotten in my entire time in school. I even feel that in an interview, anyone looking at my transcript would involuntarily ask: why is your grade in that subject so bad? But I think I was fairly devoted to that course. I did the homework basically by myself and worked through many end-of-chapter exercises. I took notes and had the whole structure clear in my head. I think I really did master the course, so maybe this grade isn't that important (even though I'm still quite unconvinced).

All that said, getting a chance to keep studying still requires a good GPA—for the recommendation-based route into grad school, the entrance exam, or applications—only then do I have a chance to continue my studies. So for the sake of my research ideals, I just have to eat dirt.

I'm now waiting to see how my rank changes once that course's grade comes out. My mood is almost on par with waiting for the gaokao results. But I think I've done everything I could.

Postscript: the course I did worst in dragged my GPA down by nearly 0.1, but my rank only dropped by 3 places. Overjoyed!

Now that we're past the confusion, let me go into more detail about the math/statistics theory I learned this year:

## Statistics/Math Theory Learning

What I mainly studied this year was high-dimensional statistics. I worked through a very famous French book, [HDS](http://high-dimensional-statistics.wikidot.com/). I don't know why it's so hard to download now; maybe there was a copyright issue and it got taken down after complaints.

I read quite a few papers, almost all dealing with high dimensions. The curse of dimensionality means any two variables you pick are almost independent, so statistical research runs into some difficulties (why am I even saying this, as if anyone's going to read it). Then there are the basic mathematical tools, like real analysis and functional analysis. I actually find these much simpler than the weird structure of those statistics courses, and I'm more comfortable learning them. Going forward I should keep strengthening my analysis foundations in a targeted way.

After that, some developments in DL. In the end I couldn't resist the temptation and stepped into interpretability myself. I was roughly following some results from the famous company Anthropic, then went through some courses and books on my own to get started, but I don't feel the results were very good.

A good reference is probably the blog of a big shot in this area: [Neelnanda](https://www.neelnanda.io/).

Although I made no real progress in my own research this year, I've got some ideas about what to study next. Once you actually read some papers, you find that the mathematical tools statistics uses aren't all that deep (at least in the areas I've explored). As for empirical processes, semiparametric efficiency, and those Inequality Engineers, I'm still skeptical—it feels like they're super-glued together from all sorts of places.

Next year I still want to try to read some more theoretical books as a supplement:

+ Van der Vaart
+ HDP
+ Statistical Inference
+ HDS

I don't know how to put it—what I learned this year was indeed more CS-ish. I even read through an Introduction to Algorithms and encountered a lot of algorithms; it felt quite interesting. I also genuinely discovered that I'm bad at memorizing these weird exercises and at remembering strange conclusions. I'd rather do things slowly; the eager-for-quick-results approach probably isn't for me. From now on I'll never again choose a course that's all memorization...

## Book of Friends

### Acknowledgments

Here I begin thanking the friends who gave me motivation this year—

I've been sent postcards two years running, and this year I even forgot to send something back. That's terrible—I feel a bit guilty. I'll make it up next time (I definitely will, right).

![Postcard](https://img.eurekaimer.icu/20261018100049-0000.jpg)

Then there's [another friend](https://blog.yon.im/) who came to Tianjin to hang out with me during National Day and even brought me a 小鞠知花 card. What a good person.

![Card of 小鞠](https://img.eurekaimer.icu/20261018100051-0002.jpg)

Although we took a group photo, I don't think I photograph well, so I won't post it (mainly because the way it turned out really wasn't very good-looking).

![Dinner](https://img.eurekaimer.icu/20261018100049-0001.jpg)

We ate a ton.

### Some Ramblings

I'd originally made plans with a friend to go to Shanghai after exams to see a GBC live, but in the end, because of national politics (gszm, her 冯 flew away), the live was canceled too. Let me quote a passage from Rina at the Budokan to commemorate my dead live—to every me that became me.

![Rina's words](https://img.eurekaimer.icu/20261018100052-0000.jpg)
