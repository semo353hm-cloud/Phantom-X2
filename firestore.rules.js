rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /replays/{replayId} {
      allow read: if request.time < resource.data.expiresAt;
      allow create: if request.auth != null;
      allow update, delete: if request.auth.uid == resource.data.userId;
    }
    match /users/{userId} {
      allow read, write: if request.auth.uid == userId;
    }
  }
}