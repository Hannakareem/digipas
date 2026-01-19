---
description: How to deploy DigiPass to public access via Vercel
---

// turbo-all
1. Initialize Git repository
```powershell
git init
git add .
git commit -m "Initial commit: DigiPass App"
```

2. Create a new repository on GitHub (https://github.com/new)
3. Follow GitHub instructions to "push an existing repository from the command line":
```powershell
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git
git branch -M main
git push -u origin main
```

4. Go to [Vercel](https://vercel.com)
5. Click **Add New** -> **Project**
6. Import your new GitHub repository.
7. Click **Deploy**.

// Note: vercel.json is already included to handle routing.
