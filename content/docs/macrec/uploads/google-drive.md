---
title: Google Drive
description: Upload recordings to your Google Drive with your own OAuth client, and share them by link.
---

MacRec uploads to your own Google Drive. It signs in with an OAuth client that you create in Google Cloud, so no one else's app is involved. MacRec asks only for access to the files it creates: it can't see anything else in your Drive.

Uploads resume where they stopped if the connection drops.

## 1. Make an OAuth client

You do this once, in the [Google Cloud console](https://console.cloud.google.com/).

1. Create a project, or choose one you have.
2. Go to **APIs & Services › Library**, find **Google Drive API**, and click **Enable**.
3. Go to **APIs & Services › OAuth consent screen**. Choose **External**, give it a name such as "MacRec", and add your own Google account under **Test users**.
4. Go to **APIs & Services › Credentials**, click **Create credentials › OAuth client ID**, and choose **Desktop app** as the type.
5. Copy the **client ID** and **client secret**.

> [!NOTE]
> While the consent screen is in **Testing**, Google lets a sign-in last 7 days. After that, uploads fail until you connect again. To avoid that, click **Publish app** on the consent screen. Because MacRec asks only for access to the files it creates, Google doesn't review the app before you publish it.

## 2. Connect MacRec

1. Open **Settings › Uploads**.
2. Under **Google Drive**, turn on **Upload to Google Drive**.
3. Paste the **OAuth client ID** and the **OAuth client secret**.
4. Click **Sign in with Google**. Google's sign-in opens in a new tab. Choose your account and allow access.
5. Back in Settings, **Account** shows **Signed in**. Under **Check the connection**, click **Test**. It says which account it connected as.

MacRec keeps the client secret and the sign-in in your login Keychain. Settings shows only whether they are set.

## Options

| Option | Default | What it does |
| --- | --- | --- |
| Folder ID | empty | Upload into this folder. Open the folder in Drive: its ID is the last part of the address, after `folders/`. Empty means the top of My Drive. |
| Anyone with the link can watch | On | Share each upload so that anyone with the link can watch it. Turn it off to keep uploads private to your account. |

## Links

After an upload, MacRec copies the Drive link, if **Copy link after upload** is on. The link works for as long as the file is in your Drive.

Recordings that are only in Drive still play in the library: MacRec streams them from Drive.

## Sign out

Click **Sign out** next to **Account** in Settings › Uploads. To remove MacRec's access completely, also remove it in your Google account under **Security › Your connections to third-party apps & services**.
