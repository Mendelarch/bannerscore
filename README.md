# BannerScore — As-Salam Group of Schools, SS3

A mobile-first, account-free student submission app for the **ADVANCED WEB DESIGN** 4ft × 3ft banner project. The student route is `/`; the password-protected teacher dashboard is `/teacher`.

## Included

- 25-student seed script; private, randomly generated 4-digit student access codes.
- Required student selfie and banner photo capture (`capture="user"` / `capture="environment"`).
- Browser-side resize to 400px selfie / 1400px banner, JPEG; server-side image decode/re-encode strips EXIF metadata.
- Three-attempt limit enforced atomically in Postgres; each attempt and its photos are retained for teacher review.
- Google Gemini vision scoring only from the server. Scores are clamped and rounded server-side; the total is calculated by the server.
- Private Supabase Storage bucket; no public image URLs. Teacher-only signed image links expire after five minutes.
- Teacher password session, roster editing (add/rename), code regeneration/export, score override, notes, CSV export, print view and delete-all-data control.
- No analytics, advertising or third-party tracking scripts. Light/dark student mode; PWA manifest.

## 1. Create Supabase project

1. Create a Supabase project. Choose the closest school-appropriate data region available to you (for example, a region in the same country/region where available).
2. Open **SQL Editor** and run the complete `supabase-schema.sql` file.
3. In **Project Settings → API**, copy the Project URL and `service_role` key. Never put the service-role key in a `NEXT_PUBLIC_` variable or in browser code.
4. Confirm the Storage bucket named `bannerscore-private` exists and is **Private**. The SQL creates/updates it with an 8 MB object limit and image MIME allow-list.

## 2. Configure environment

Copy `.env.example` to `.env.local` and fill in:

```env
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
SUPABASE_SERVICE_ROLE_KEY=YOUR_SERVICE_ROLE_KEY
GEMINI_API_KEY=YOUR_GOOGLE_AI_STUDIO_API_KEY
GEMINI_MODEL=gemini-2.5-flash
TEACHER_PASSWORD=USE_A_LONG_UNIQUE_PASSWORD
TEACHER_SESSION_SECRET=USE_AT_LEAST_32_RANDOM_CHARACTERS
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

`DATABASE_URL` is included as an optional deployment/tooling variable; the application itself uses the Supabase service-role client. The default model is `gemini-2.5-flash`, which accepts image input. You can change `GEMINI_MODEL` to another vision-capable Gemini model enabled for your Google AI Studio project. The Gemini key is read only in the server route and is never sent to the browser.

## 3. Install, seed and run

Requires Node.js 20.9+.

```bash
npm install
npm run seed
npm run dev
```

Open `http://localhost:3000`. The seed script inserts the 25 names supplied for the class and writes `student-access-codes.csv` in the project root. Print that CSV and privately distribute each student's code. Running the seed again rotates the codes, so do not rerun it after distributing codes unless you intend to invalidate them.

For production:

```bash
npm run build
npm start
```

Deploy to Vercel or Render with HTTPS. Add all `.env.local` values as encrypted deployment environment variables. Set `NEXT_PUBLIC_APP_URL` to the production origin. Do not commit `.env.local`, CSV code sheets, or secrets.

## 4. Teacher guide

1. Visit `/teacher` and sign in with `TEACHER_PASSWORD`.
2. Use **Generate / export codes** to download a fresh CSV of private access codes for the current roster. This action replaces every student's existing code. Keep the CSV private and distribute codes individually.
3. Add a student with the roster field, or select a student and edit their name. The seed list already includes all 25 supplied students.
4. Select a student to view their selfie, banner photo, every attempt, individual criterion scores, AI feedback and timestamps. Photo links expire after five minutes; refresh the dashboard to issue new links.
5. Enter the teacher's final mark (0–20) and a note, then save. The roster displays the teacher override when present; otherwise it displays the highest AI score.
6. Use **Export CSV** for marks and **Print** for a print-friendly dashboard. The access-code export is separate from the marks export.
7. **Delete all data** permanently removes students, attempt records, photos, marks and notes. It cannot be undone. Use only after exporting anything the school needs to retain.

## 5. Privacy and safeguarding

- Students do not create accounts. A roster selection plus a private 4-digit code is used to associate a submission with a student. Treat access-code sheets as confidential.
- Selfies and banners are stored in a private bucket. There are no public image URLs; signed links are created only by authenticated teacher endpoints and expire after five minutes.
- The student-facing class endpoint returns names and opaque IDs only. It never returns access-code hashes, marks or images.
- Images are validated/re-encoded on the server as JPEG, which removes EXIF metadata. Each incoming photo must be at most 8 MB and be JPEG, PNG or WebP.
- Uploads are rate-limited to five requests per IP per 15-minute window. The database enforces three attempts per student, including concurrent requests.
- No analytics, ad pixels or external font scripts are included. The app sends only the banner image to Google's Gemini API for assessment; the selfie is never sent to Gemini.
- Follow the school's consent, retention and child-safeguarding requirements before collecting student photos. Select a school-approved Supabase region and review Google Gemini data-processing/retention terms before enabling AI scoring for minors.

## Scoring rubric (20 marks)

| Criterion | Maximum |
|---|---:|
| JavaScript interactivity | 3 |
| Responsive web design | 3 |
| Web development & programming | 3 |
| Interactive user interfaces | 3 |
| Icons, symbols & diagrams | 3 |
| Creativity & originality | 2 |
| Layout, colour & readability | 3 |
| **Total** | **20** |

The app instructs Gemini to assess only visible content, not penalise phone-photo quality, and return zero for all criteria if the photo is not a banner. The server clamps each criterion to its maximum and calculates the total. Student result screens include the required guidance note: **“AI score for guidance. Your teacher gives the final mark.”**

## Production checklist

- [ ] Run `supabase-schema.sql` in the correct project.
- [ ] Set all secrets in the deployment environment; use a long teacher password and random session secret.
- [ ] Confirm the bucket is private and no public bucket policy exists.
- [ ] Generate and securely distribute codes.
- [ ] Test invalid code, missing selfie, unsupported file, >8 MB file, attempt 4, and teacher-only image access.
- [ ] Confirm school approval, photo consent, retention period and AI processing arrangements before launch.
- [ ] Back up/export results before using delete-all-data.

Footer brand: **Built by Cyber That's Creative**.
