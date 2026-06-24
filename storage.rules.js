rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /replays/{userId}/{fileName} {
      allow read: if true;
      allow write: if request.auth.uid == userId && request.resource.size < 500 * 1024 * 1024;
    }
    match /sounds/{userId}/{fileName} {
      allow read, write: if request.auth.uid == userId && request.resource.size < 10 * 1024 * 1024;
    }
    match /fonts/{userId}/{fileName} {
      allow read, write: if request.auth.uid == userId && request.resource.size < 5 * 1024 * 1024;
    }
  }
}