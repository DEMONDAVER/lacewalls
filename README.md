# Lace Walls by David

This is the current static website. The homepage is `index.html`. The kitchen builder uses `builder.html`, `builder.js`, and `cabinet-data.js`. Its list downloads as a text file, and its email button opens the customer's email app.

## Preview locally

From the extracted folder, run `python -m http.server 8000` and open <http://localhost:8000>. Check the pages on a phone and test a cabinet quote list before launch.

## Upload to GitHub

1. In your existing GitHub account, create a repository called `lacewalls`. For GitHub Pages on GitHub Free, make the repository public.
2. Unzip this package. Upload the extracted contents with `index.html` at the repository root. Keep the `images` folder and its subfolders together. Commit to `main`.
3. In the repository, go to **Settings → Pages**, select **Deploy from a branch**, and choose **main** and **/ (root)**. Open the preview URL shown there.
4. Check GitHub Pages' [usage rules](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits) before publishing a business site, especially if you add online ordering or payment.

## Connect LaceWalls.com after review

Keep the registration at GoDaddy. Verify the domain in GitHub Pages and use the [GitHub custom-domain instructions](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site) to connect it. Make the website DNS changes at the provider listed on the domain's current nameservers. The nameservers were TotalChoice Hosting when checked on December 7, 2026. Confirm where the DNS zone is being managed at launch and preserve any email records. Once the domain points to the new site, check both the root and www addresses and confirm HTTPS works.

The upload package leaves the existing domain settings as they are.
