# Backend API Integration Contracts

This document specifies all HTTP endpoints expected by the ResumeLens frontend (`services/api.ts`, `services/authService.ts`, `services/resumeService.ts`, `services/analysisService.ts`, `services/shareService.ts`).

Configure the backend base URL in `.env.local`:

```env
NEXT_PUBLIC_API_BASE_URL=http://localhost:5000
NEXT_PUBLIC_ENABLE_DEMO_FALLBACK=false
NEXT_PUBLIC_API_TIMEOUT_MS=15000
```

## Standard Error Format

Non-2xx responses should return JSON matching `ApiError` (`types/api.ts`):

```json
{
  "status": 400,
  "code": "VALIDATION_ERROR",
  "message": "Human-readable error message",
  "details": {
    "email": ["Must be a valid email address"]
  }
}
```

The browser authenticates with an HTTP-only `resumelens_auth` JWT cookie (`credentials: include`). The API also accepts `Authorization: Bearer <token>` for compatible clients. User IDs are always derived from the verified token.

---

## 1. Authentication & User Endpoints

### `POST /api/auth/register`
- **Auth:** Public
- **Request JSON:** `{ "fullName": string, "email": string, "password": string, "targetRole": string }`
- **Response `202`:** `{ "email": string, "verificationRequired": true, "resendAfterSeconds": number, "alreadyPending"?: boolean }`; OTP is sent by email and is never returned.
- **Errors:** `400` validation error, `409` email already registered

### `POST /api/auth/verify-otp`
- **Auth:** Public
- **Request JSON:** `{ "email": string, "otp": "000000" }`
- **Response `201`:** `{ "user": UserProfile, "isDemoSession": false }`; the account is created only after verification and the JWT is set in an HTTP-only cookie.
- **Errors:** `400` invalid, expired, or incorrect OTP; `409` email already registered; `429` attempt limit reached

### `POST /api/auth/resend-otp`
- **Auth:** Public
- **Request JSON:** `{ "email": string }`
- **Response `200`:** `{ "email": string, "resendAfterSeconds": 60 }`; OTP is sent by email and is never returned.
- **Errors:** `404` no pending verification; `429` resend cooldown or request rate limit

### `POST /api/auth/login`
- **Auth:** Public
- **Request JSON:** `{ "email": string, "password": string, "rememberMe"?: boolean }`
- **Response `200`:** `{ "user": UserProfile, "isDemoSession": false }`; the JWT is set in an HTTP-only cookie.
- **Errors:** `401` invalid credentials, `403` email not verified

### `POST /api/auth/forgot-password`
- **Auth:** Public
- **Request JSON:** `{ "email": string }`
- **Response `200`:** `{ "sent": true }`
- **Errors:** `400` invalid email, `429` rate limit

### `POST /api/auth/reset-password`
- **Auth:** Public (token-verified)
- **Request JSON:** `{ "token": string, "password": string }`
- **Response `200`:** `{ "reset": true }`
- **Errors:** `400` invalid/expired reset token, `503` email delivery is not configured

### `POST /api/auth/logout`
- **Auth:** Optional (clears the HTTP-only cookie even if the session expired)
- **Response `200`:** `{ "ok": true }`

### `GET /api/user/profile` & `PUT /api/user/profile`
- **Auth:** Required
- **PUT Request JSON:** Partial `UserProfile` (`fullName`, `email`, `phone`, `location`, `bio`, `profileImage`, `targetRole`, `experienceLevel`, `institutionOrCompany`, `skills`)
- **Response `200`:** `UserProfile`

### `GET /api/auth/me`
- **Auth:** Required
- **Response `200`:** `UserProfile`

### `PUT /api/user/password` and `DELETE /api/user/account`
- **Auth:** Required
- Password request: `{ "currentPassword": string, "newPassword": string }`
- Responses: `{ "updated": true }` and `{ "deleted": true }`

---

## 2. Public & Private Resume Endpoints

### `POST /api/resume/quick-scan`
- **Auth:** Public (no login required)
- **Request:** `multipart/form-data`
  - `file`: PDF or DOCX (max 5 MB)
  - `targetRole`: string
  - `jobDescription`: optional string
- **Response `200`:** `QuickReport` (`types/resume.ts`); the server stores an expiring scan record so it can be claimed after sign-in.
  - **Important:** Omit `jobMatchScore`, `matchedJobKeywords`, and `missingJobKeywords` when `jobDescription` is empty.
- **Errors:** `400` unsupported file type/empty file, `413` file > 5 MB, `422` unparseable PDF/DOCX

### `POST /api/resume/upload`
- **Auth:** Bearer token
- **Request:** `multipart/form-data` with field `file`
- **Response `200`:** `UploadResumeResponse`

### `POST /api/resume/analyze`
- **Auth:** Bearer token
- **Request JSON:** `{ "resumeId": string, "fileName": string, "fileSizeBytes": number, "fileType": "pdf" | "docx", "targetRole": string, "jobDescription"?: string }`
- **Response `200`:** `ResumeAnalysisReport`
- **Revision-history requirement:** Every successful analysis must be stored as a distinct report/history record with a new unique report ID, even when the same resume file is analyzed again with a changed target role or updated resume. Do not overwrite the previous analysis record. The frontend uses the returned report ID to open and delete each version independently.

### `POST /api/resume/:id/claim`
- **Auth:** Bearer token
- **Purpose:** Associates an anonymous public `quick-scan` report with the newly logged-in/signed-up user account.
- **Response `200`:** `ResumeAnalysisReport`
- **Errors:** `404` report not found or expired

### `GET /api/resume/:id`
- **Auth:** Bearer token (owner verified by backend)
- **Response `200`:** `ResumeAnalysisReport`
- **Errors:** `403` forbidden, `404` not found

### `POST /api/resume/job-match`
- **Auth:** Bearer token
- **Request JSON:** `{ "resumeId": string, "jobTitle": string, "jobDescription": string }`
- **Response `200`:** `JobMatchResult`

### `GET /api/resume/history`
- **Auth:** Bearer token
- **Optional query:** `search`, `fileType`, `sort=date|score`, `order=asc|desc`, `page`, `limit`
- **Response `200`:** `AnalysisHistoryItem[]`; pagination totals are exposed in `X-Total-Count`.

### `DELETE /api/resume/:id`
- **Auth:** Bearer token
- **Response `200`:** `{ "deleted": true }`

---

## 3. Job Matching & Dashboard

### `POST /api/job-match` (also `POST /api/resume/job-match`)
- **Auth:** Required
- **Request JSON:** `{ "resumeId": string, "jobTitle": string, "jobDescription": string }`
- **Response `200`:** `JobMatchResult`

### `GET /api/job-match/history`, `GET /api/job-match/:id`, `DELETE /api/job-match/:id`
- **Auth:** Required; only the owning account can access or delete matches.

### `GET /api/dashboard/stats` and `GET /api/dashboard/recent-activity`
- **Auth:** Required
- Return counts/aggregates and recent user-owned activity from MongoDB.

## 4. Public Shareable Preview Endpoints

### `POST /api/share`
- **Auth:** Required for private reports; public quick scans may be shared using the unguessable scan ID after explicit user action.
- **Request JSON:** `{ "reportId": string }`
- **Response `201`:** `ShareLink`; includes a one-time `revokeToken` for revoking anonymous quick-scan links.

### `GET /api/share/:id`
- **Auth:** Public (token validated by backend)
- **Response `200`:** `PublicSharePreview` (`status: "valid" | "expired" | "invalid"`)
  - **Privacy requirement:** Must NEVER include email, phone number, street address, or raw resume text.
- **Errors:** `404` invalid token, `410` expired token (or return `200` with `status: "expired"` / `"invalid"`)

### `DELETE /api/share/:id`
- **Auth:** Report owner, or `X-Share-Revoke-Token` for an anonymous quick-scan link
- **Response `200`:** `{ "revoked": true }`
