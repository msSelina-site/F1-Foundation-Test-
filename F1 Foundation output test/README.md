# 高阳 Online Grammar Output Test

高阳教育学院 F1 Foundation 线上语法测验网站。

## 已完成的功能

- 20 分钟倒计时与时间到自动交卷
- 50 道题，满分 50 分
- 45 分自动评分
- Section A 第 6–10 题由老师人工复核
- Teacher Mode 独立 PIN 登录
- 学生成绩数据库
- 班级弱项分析
- Excel `.xls` 成绩导出
- 手机、平板及电脑响应式设计
- 高阳原版 Logo 与品牌配色

## 技术结构

- React 19
- Vinext / Vite
- Cloudflare Workers
- Cloudflare D1
- Drizzle ORM
- TypeScript

## GitHub 上传方法

1. 在 GitHub 建立一个新的空白 Repository。
2. 解压下载的 ZIP。
3. 把解压后的所有文件上传到 Repository。
4. 请保留以下隐藏文件：
   - `.gitignore`
   - `.env.example`
   - `.openai/hosting.json`
5. 不要上传 `.env.local`、真实 Teacher PIN 或任何密码。

如果使用 Git 指令：

```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/YOUR-REPOSITORY.git
git push -u origin main
```

## 本地运行

需要 Node.js 22.13 或以上。

```bash
npm install
cp .env.example .env.local
npm run dev
```

打开终端显示的本地网址。

## Teacher PIN

Teacher PIN 不会写入公开代码。请在本地 `.env.local` 或部署平台的环境变量中设置：

```env
TEACHER_PIN=your-private-pin
```

不要把 `.env.local` 上传到 GitHub。

## 数据库

网站使用 D1 数据库，数据表 migration 已放在 `drizzle/`。

- `grammar_submissions`：正式学生成绩
- 自动保存学生姓名、班级、答案、自动分数、最终分数、弱项、用时与复核状态

修改 `db/schema.ts` 后，可运行：

```bash
npm run db:generate
```

## 主要文件

| 文件 | 用途 |
|---|---|
| `app/questions.ts` | 50 道题目与分区资料 |
| `app/quiz.tsx` | 学生考试、倒计时和成绩画面 |
| `app/teacher/page.tsx` | Teacher Mode 后台 |
| `app/api/submissions/route.ts` | 自动评分与成绩写入 |
| `app/api/teacher/route.ts` | 老师登录、成绩读取与人工复核 |
| `db/schema.ts` | 数据库结构 |
| `public/gaoyang-logo.png` | 高阳原版 Logo |
| `app/globals.css` | 品牌配色与响应式设计 |

## 更换题目或答案

- 题目：修改 `app/questions.ts`
- 自动评分答案：修改 `app/api/submissions/route.ts` 内的 `autoAnswers`
- 人工复核题：目前固定为 Question 6–10

修改后请运行：

```bash
npm run build
```

确认构建成功后才部署。

## 安全说明

- Teacher PIN 只存放在服务器环境变量，不会发送到学生浏览器。
- Teacher Mode API 会在服务器端验证 PIN。
- 请勿把 `.env.local` 或真实密码提交到公开 GitHub Repository。
