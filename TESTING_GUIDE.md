# Exercise 4 - Practical Testing Guide

## Quick Start

Both servers are running:
- **Angular Frontend**: http://localhost:4200
- **.NET API**: http://localhost:5000

---

## Test 1: Login & HttpOnly Cookie Verification

### Steps:
1. Navigate to http://localhost:4200
2. Log in with credentials:
   - Username: `admin`
   - Password: `Password123!`

### Verify in DevTools:
1. Open **DevTools** → **Application** → **Cookies** → **http://localhost:4200**
2. Look for `tms_auth` cookie
3. Confirm it has:
   - ✓ **HttpOnly**: Yes (should be checked)
   - ✓ **Secure**: No (for development)
   - ✓ **SameSite**: Lax
   - ✓ **Path**: /
   - ✓ **Expires**: ~2 hours from login

**Expected**: Cookie is blocked from JavaScript access (HttpOnly prevents XSS attacks)

---

## Test 2: XSRF Token & Credentials in Requests

### Steps:
1. After login, open **DevTools** → **Network** tab
2. Browse to any page that displays courses
3. Click on a course card to view details (or any action)
4. In Network tab, find a **POST**, **PUT**, or **DELETE** request

### Verify Headers:
Look at the request headers:
- ✓ **X-XSRF-TOKEN**: [token value] (should be present)
- ✓ **Cookie**: tms_auth=header.payload.signature-demo-token (should be sent)

**Expected**: Request includes both XSRF header and auth cookie automatically

---

## Test 3: Error Interception (Course at Capacity)

### Steps:
1. Open **DevTools** → **Console** tab (keep it open)
2. In the app, attempt to enroll in a course that shows full capacity
3. Watch the console

### Verify:
- ✓ Console shows: `API Error Response: "Course DB-401 is at maximum capacity."`
- ✓ Error message matches C# backend `ProblemDetails.detail` property
- ✓ UI displays user-friendly error notification

**Expected**: Structured error from backend is properly parsed and displayed

---

## Test 4: Real-Time SignalR (Live Updates)

### Steps:
1. Open two browser windows/tabs (both logged in):
   - Window A: http://localhost:4200
   - Window B: http://localhost:4200
2. Open **DevTools** → **Network** in Window A
3. Look for WebSocket connection to `/hubs/tms`
4. Trigger any enrollment update in Window A
5. Watch Window B refresh automatically

### Verify:
- ✓ Network tab shows WebSocket connection (green indicator)
- ✓ Window B updates in real-time (~100-500ms) without page refresh
- ✓ No polling requests; pure WebSocket communication

**Expected**: Real-time synchronization across tabs without user interaction

---

## Test 5: Optimistic Delete with Rollback

### Steps:
1. Open **DevTools** → **Network** tab
2. Find a course card in the list
3. Click the **Delete** button on a course

### Verify Instant Feedback:
- ✓ Course card **disappears immediately** from the UI
- ✓ No network latency delay

### Verify Rollback (if active enrollments exist):
- ✓ After ~500ms, course card **reappears**
- ✓ Error message appears: `"Cannot delete course: active student enrollments exist."`
- ✓ Network tab shows **409 Conflict** response

### Verify Success (if no enrollments):
- ✓ Course card stays removed
- ✓ Network tab shows **204 No Content** (success)

**Expected**: Instant UI feedback, then automatic rollback if server rejects

---

## Test 6: Session Expiry (401 Unauthorized)

### Steps:
1. Log in normally
2. Wait for 2 hours OR manually invalidate the session
3. Attempt any API request (refresh page, click a button)

### Verify:
- ✓ Console shows: `API Error Response: "[Session expired message]"`
- ✓ User is **automatically redirected** to `/login` page
- ✓ No error modal; seamless UX

**Expected**: 401 errors trigger automatic redirect to login

---

## Test 7: CORS Validation (DevTools Network)

### Steps:
1. Open DevTools → **Network** tab
2. Perform any API request
3. Look at request/response headers

### Verify Request Headers:
- ✓ **Origin**: http://localhost:4200 (or 4200)
- ✓ **Access-Control-Request-Method**: POST/PUT/DELETE (for preflight)

### Verify Response Headers:
- ✓ **Access-Control-Allow-Origin**: http://localhost:4200
- ✓ **Access-Control-Allow-Credentials**: true
- ✓ **Access-Control-Allow-Methods**: GET, POST, PUT, DELETE, OPTIONS

**Expected**: Browser allows cross-origin requests due to CORS policy

---

## Troubleshooting

### Issue: "Cannot connect to API"
- **Check**: Is `dotnet run` still running? (http://localhost:5000/health/live should return "live")
- **Fix**: Restart API server

### Issue: "Port 4200/12409 already in use"
- **Check**: Kill previous Angular server
- **Fix**: Use suggested alternate port or kill process

### Issue: "tms_auth cookie not appearing"
- **Check**: Is login actually succeeding? (Should see dashboard after login)
- **Fix**: Check browser console for errors, verify AuthController is returning 200 OK

### Issue: "XSRF-TOKEN header not sent"
- **Check**: Is XSRF-TOKEN cookie present in DevTools?
- **Fix**: Perform a GET request first (to receive XSRF-TOKEN), then try mutation

### Issue: "WebSocket connection fails"
- **Check**: Is SignalR hub configured with `.RequireCors("TmsClient")`?
- **Fix**: Restart API server after verifying Program.cs has the change

---

## Success Criteria Checklist

- [ ] ✅ tms_auth cookie is HttpOnly
- [ ] ✅ X-XSRF-TOKEN header sent on mutations
- [ ] ✅ Error messages from server display in console
- [ ] ✅ 401 errors redirect to login
- [ ] ✅ Real-time updates via WebSocket
- [ ] ✅ Delete is instant, then rollback on error
- [ ] ✅ CORS headers present in requests/responses

**All tests passing?** 🎉 **Module 10 Lab Session 3 is COMPLETE!**

---

## Manual Test Scenario: "The Capacity Crisis"

**Story**: Liya wants to enroll in Database Internals. It shows "8/8 enrolled", but she clicks Enroll anyway.

### Expected Behavior:
1. Loading spinner appears briefly
2. Error notification: `"Course DB-401 is at maximum capacity."`
3. Console log: `API Error Response: "Course DB-401 is at maximum capacity."`
4. Enrollment button re-enables
5. User can retry or choose different course

### If you see this: ✅ **Error handling is working perfectly!**

---

## Manual Test Scenario: "The Reluctant Deletion"

**Story**: Abeba tries to delete an old course that still has 3 active enrollments.

### Expected Behavior:
1. Click Delete on course card
2. Card **instantly vanishes** (optimistic update)
3. After ~200ms, card **reappears**
4. Error notification: `"Cannot delete course: active student enrollments exist."`
5. Network tab shows **409 Conflict**

### If you see this: ✅ **Optimistic rollback is working perfectly!**

---

## Live Sync Test Scenario: "The Twin Windows"

**Story**: Two instructors logged in, one approves an enrollment, the other should see it immediately.

### Expected Behavior:
1. Window A: Click "Approve" on pending enrollment
2. Window A: Enrollment status changes to "Approved" instantly
3. Window B: Enrollment status changes to "Approved" within 500ms (no refresh clicked!)
4. Network tab in Window B: Shows WebSocket message from hub, NOT new HTTP request

### If you see this: ✅ **Real-time sync is working perfectly!**

