# 🚀 GitHub Pages Deployment Guide

Your workspace does not currently have a Git repository initialized (it looks like it was downloaded as a ZIP archive). Follow these simple steps to push this project to GitHub and host your interactive visualizer on **GitHub Pages** completely for free.

---

## Step 1: Create a new Repository on GitHub
1. Go to [GitHub.com](https://github.com) and log in.
2. Click the **New** button (or go to [github.com/new](https://github.com/new)).
3. Name your repository (e.g., `cpu-scheduling-visualizer`).
4. Set it to **Public** (required for free GitHub Pages hosting).
5. **Do NOT** initialize it with a README, `.gitignore`, or license (we already have those).
6. Click **Create repository**.

---

## Step 2: Initialize Git and Push your Code
Open your terminal (PowerShell or Command Prompt) in the root directory of this project (`CPU_SchedulingAlgorithms-main (1)`) and run the following commands:

```bash
# 1. Initialize git
git init -b main

# 2. Add all files (original C++ code + new React visualizer)
git add .

# 3. Create your first commit
git commit -m "feat: add interactive web visualizer and deployment workflow"

# 4. Link to your GitHub repository
# (Replace USERNAME and REPO-NAME with your actual GitHub username and repository name)
git remote add origin https://github.com/USERNAME/REPO-NAME.git

# 5. Push the code to GitHub
git push -u origin main
```

---

## Step 3: Enable GitHub Actions Deployment
Since we have already configured a GitHub Actions workflow in `.github/workflows/deploy.yml`, it will run automatically when you push! However, you must grant write permissions for Pages deployment:

1. On your GitHub repository page, click the **Settings** tab.
2. In the left sidebar, click **Actions** -> **General**.
3. Scroll down to the bottom under **Workflow permissions**.
4. Select **Read and write permissions**.
5. Click **Save**.

---

## Step 4: Configure GitHub Pages Source
1. In the repository **Settings** sidebar, click **Pages**.
2. Under **Build and deployment** -> **Source**, select **GitHub Actions** from the dropdown menu.
3. That's it! GitHub Actions will now automatically build and host the application.

---

## Step 5: Access Your Live Visualizer
Once the deployment workflow completes (usually takes less than 1 minute):
1. Go to **Settings** -> **Pages**.
2. You will see a message at the top saying:
   > **Your site is live at:** `https://<your-username>.github.io/<your-repo-name>/`
3. Click the link to open your premium, interactive CPU Scheduling Visualizer!

---

## How to Run Locally in the Future
To run the visualizer locally on your machine at any time:
1. Open a terminal in the `scheduler-visualizer` folder.
2. Run `npm install` (if you haven't already).
3. Run `npm run dev`.
4. Open the local address (e.g. `http://localhost:5173`) in your browser.
