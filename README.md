# 画点什么 · Drawn After

[![北斋 1823 年的一只狐狸，尾巴是蓝色圆珠笔画的](hi/card.jpg)](https://laisen02.github.io/draw/hi/)

**黑的是别人画的，蓝的是你画的。** 打开就给你一张图、一种画法，拿一支圆珠笔，照着画在自己的本子上。

- 它是做什么的：https://laisen02.github.io/draw/hi/ （English: https://laisen02.github.io/draw/hi/en/ ）
- 直接画：https://laisen02.github.io/draw/

- 给刚开始画画的人：一支圆珠笔，一本本子，手机或平板放在旁边。两条线分开放：**照着画**（看到喜欢的就画），**学画**（日漫的人怎么画，一站一站）。
- 手机、平板、电脑都能用。加到手机桌面，就像一个 app；看过的图，没有网也看得到。
- 没有账号，不用登录。画过的、拍的照片、截的图，都只存在你自己的设备里，不上传。只有你自己打开「画本保险箱」，才会放一份到**你自己的** GitHub 私人仓库里，别人看不到。

## 图从哪里来
画都是真人画的，没有一张是 AI 画的。每一张的作者、来源、许可、我们改了什么，都写在页面里：点开一张图往下看，或者「我的 → 这些图是谁画的」。
老实说：「几笔」「外形」和蓝色的示范，是程序照着原画描的，不是画家画的；「学画」里的示意图，是在真人画的漫画上加了蓝色的线，有几张是程序画的，旁边写着；「日漫小人」是 3D 模型变的线，不是手画的。页面上的句子是 AI 写的，程序也是和 AI 一起做的。
大多数是公有领域；一部分是 CC BY、CC BY-SA、CC BY-NC，或者作者自己公开允许使用的，例如佐藤秀峰《ブラックジャックによろしく》、瀬尾浩史《うぶんちゅ！》。要拿去别处用，请照每一张自己的许可；**不要拿去卖**。从 CC BY-SA 的画改过来的（裁切、去纸色、做成几笔），用同样的许可放在这里。

**官方放出来给大家用的角色**，照官方自己的规定，我们不能另外给许可，也请不要拿去卖：
- ユニティちゃん：© Unity Technologies Japan/UCL，照 [ユニティちゃんライセンス条項 3.0](https://unity3d.jp/unity-chan_contents/license.php)。只取了线，改过的这些图也照同样的条款；不能拿去训练或者喂给 AI 画图。官方的条款全文在 [License/](License/)。
- プロ生ちゃん 的官方插画，和四格漫画《すぱこー》（池村ヒロイチ、大川ぶくぶ）：© 2013–2023 Pronama LLC，照 [利用ガイドライン](https://kei.pronama.jp/guideline-others/)。
- 東北ずん子・ずんだもんプロジェクト：© SSS LLC.，照 [ガイドライン](https://zunko.jp/guideline.html)。
- 初音ミク、鏡音リン、鏡音レン：© Crypton Future Media, INC.，CC BY-NC 3.0。

一百多张画，只在美国和「作者去世满五十年」的地方是公有领域（例如丰子恺、科克托、瑟伯，1930 年前后的报纸漫画，和几本 1940、50 年代没有续版权的漫画书）；欧洲、新加坡、日本有些要再等几年。每一张的来源里都写了，在你那里能不能用，请先看一下。

**你是画的人，不想让自己的画放在这里？** 在这个仓库开一个 issue，写是哪一张，就会拿掉。

## 用到的东西
- 照片变成线：[Informative Drawings](https://github.com/carolineec/informative-drawings)（MIT），[U²-Net](https://github.com/xuebinqin/U-2-Net)（Apache-2.0），[TensorFlow.js](https://github.com/tensorflow/tfjs)（Apache-2.0）。许可全文在 `photo/LICENSES.txt`。
- 日漫小人：pixiv 和 VRoid 项目公开的三个样品模型，我们拿掉了颜色，只留画线要用的形状。每一个的许可在 `doll/LICENSES.txt`。
- 这个网页自己的程序：可以看、可以学；想拿去用，先开一个 issue 说一声。
- 字体：思源黑体、思源宋体（SIL Open Font License 1.1，全文也在 `photo/LICENSES.txt`）。

You are welcome to use this page. Every picture was drawn by a person, none by AI; its author, source and licence are shown in the page. The simplified versions (「几笔」), the outlines and the blue demo lines were traced from the originals by a program, the turnable figures are line renderings of 3D sample models by pixiv / the VRoid project (see `doll/LICENSES.txt`), and the short sentences were written with AI. Some pictures are CC BY-NC or used with the author's own terms, so please do not sell them. Pictures of Unity-chan (© Unity Technologies Japan/UCL, UCL 3.0), Pronama-chan and the comic 'Spaco' (© Pronama LLC), the Tohoku Zunko project (© SSS LLC.) and Hatsune Miku (© Crypton Future Media) follow the rights holders' own guidelines; we cannot give you any further licence, and the Unity-chan pictures may not be used to train or feed AI image generators. More than a hundred pictures are public domain only in the US and in places where copyright ends 50 years after the author's death. If you made one of these pictures and would rather not have it here, please open an issue and it will be removed.
