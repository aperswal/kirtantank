# Mac setup runbook

Verified December 16, 2026. Run commands in order. Skip accounts you already have.

## 1. Accounts and subscriptions

| Service | Do this                                                                                                                                                                                                        |
| ------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Claude  | Sign up at [claude.ai](https://claude.ai), then [upgrade](https://claude.ai/upgrade) to **Pro, billed monthly: $20/month US**. [Pricing](https://support.claude.com/en/articles/8325606-what-is-the-pro-plan). |
| ChatGPT | Sign up at [chatgpt.com](https://chatgpt.com). Profile → Upgrade Plan → **Get Plus: $20/month US**. [Pricing](https://help.openai.com/en/articles/6950777-what-is-chatgpt-plus).                               |
| GitHub  | [Create a free account](https://github.com/signup), choose a username, and verify your email.                                                                                                                  |
| Vercel  | [Create an account](https://vercel.com/signup) using GitHub. Choose [Hobby](https://vercel.com/docs/plans/hobby) for personal, non-commercial use.                                                             |

AI subscriptions total **$40/month before applicable tax**. Both have usage limits. Use subscription sign-in below; API billing is separate.

## 2. Install Homebrew

Open macOS **Terminal** and run the [official installer](https://brew.sh):

```sh
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"
```

Follow its prompts, including Command Line Tools if requested. Run the commands it prints under **Next steps** to add Homebrew to your PATH. Then:

```sh
brew --version
```

## 3. Install Warp and the CLIs

```sh
brew install git gh node
brew install --cask warp claude-code codex
npm install -g vercel pnpm@10.27.0
open -a Warp
```

Finish Warp’s welcome screen. Run the remaining commands in Warp.

Install references: [Warp](https://docs.warp.dev/getting-started/quickstart/installation-and-setup/), [Claude Code](https://code.claude.com/docs/en/setup), [Codex](https://formulae.brew.sh/cask/codex), [Vercel CLI](https://vercel.com/docs/cli).

## 4. Log GitHub into the terminal

```sh
gh auth login --hostname github.com --git-protocol https --web
gh auth setup-git
gh auth status
```

Complete the browser authorization. Set your commit identity, replacing both example values; use your verified email or the private noreply address from [GitHub email settings](https://github.com/settings/emails):

```sh
git config --global user.name "Your Name"
git config --global user.email "YOUR_GITHUB_EMAIL"
```

[GitHub login reference](https://cli.github.com/manual/gh_auth_login).

## 5. Log Vercel into the terminal

```sh
vercel login
vercel whoami
```

Complete the browser/device-code flow with the Vercel account you just created. [Login reference](https://vercel.com/docs/cli/login).

## 6. Get this project and sign into both AI tools

```sh
gh repo clone aperswal/kirtantank
cd kirtantank
pnpm install --frozen-lockfile
```

To push changes from a different GitHub account, [fork this repo](https://github.com/aperswal/kirtantank/fork) first and clone `YOUR_USERNAME/kirtantank` instead.

For [Claude Code](https://support.claude.com/en/articles/11145838-use-claude-code-with-your-pro-max-or-ultra-plan):

```sh
claude
```

Choose your Claude subscription account and finish browser sign-in using the **Pro account from step 1**. If already signed into the wrong account, enter `/login`. Exit with Ctrl+D.

For [Codex](https://learn.chatgpt.com/docs/auth), OpenAI’s coding CLI:

```sh
codex login
codex
```

Choose **Sign in with ChatGPT** using the **Plus account from step 1**. Exit with Ctrl+D. No API keys are needed for either subscription login.

## 7. Run and stop the site

Inside the `kirtantank` folder:

```sh
pnpm dev
```

Open the localhost URL it prints. **Ctrl+C stops the local server.** To work on the code, open another Warp tab in this folder and run `claude` or `codex`.

Before publishing changes:

```sh
pnpm build
pnpm test
```

For your own deployment, run `vercel` and select your own account/project; use `vercel --prod` when ready to publish. Logging into Vercel does not grant access to someone else’s deployment team.
