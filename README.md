# Khel Bhawan Motihari – Gym Website

Full-stack gym website for **Khel Bhawan Motihari**, Motihari Kachari, Bihar (Pin: 845401). Student offers available.

## Tech Stack

- **Frontend:** HTML, CSS, JavaScript, Bootstrap 5
- **Backend:** Node.js with Express
- **Database:** MongoDB (Mongoose)
- **File Upload:** Multer
- **Other:** dotenv, CORS

## Setup

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure environment**
   - Copy `.env.example` to `.env` (or use the existing `.env`)
   - Set `MONGODB_URI` (e.g. `mongodb://localhost:27017/khel-bhawan-gym` or MongoDB Atlas URI)
   - Optionally set `PORT` (default: 3000)

3. **Start MongoDB** (if using local MongoDB)
   - Ensure MongoDB is running on your machine

4. **Run the server**
   ```bash
   npm start
   ```

5. **Open in browser**
   - Website: http://localhost:3000 (or the port in `.env`, e.g. 3001)
   - Admin: http://localhost:3000/admin

6. **Access from mobile (same WiFi)**
   - When you run `npm start`, the terminal shows: `Mobile access (same WiFi): http://192.168.x.x:3001`
   - Open that URL on your phone’s browser to use the site on mobile.

## Features

- **Home:** Hero, About, Services, Timing, Pricing, Gallery, Contact, Map
- **Contact form:** Saves to MongoDB via `POST /api/contact`
- **Gallery:** Loads photos from `GET /api/photos`; admin can upload via `POST /api/upload`
- **Admin:** Upload gym images, view uploaded images

## API Routes

| Method | Route           | Description              |
|--------|-----------------|--------------------------|
| POST   | /api/contact    | Save contact form data   |
| POST   | /api/upload     | Upload gym photo (Multer)|
| GET    | /api/photos     | Get all uploaded photos  |

## Security

- Basic validation on contact and upload
- File type validation (JPEG, PNG, GIF, WebP only)
- Max file size 5MB for uploads

## Folder Structure

```
├── server.js
├── models/
│   ├── Contact.js
│   └── Photo.js
├── routes/
│   ├── contact.js
│   ├── photos.js
│   └── upload.js
├── public/
│   ├── index.html
│   ├── admin.html
│   ├── css/style.css
│   └── js/
│       ├── main.js
│       └── admin.js
├── uploads/
├── .env
├── .env.example
└── package.json
```

## Gym Details

- **Name:** Khel Bhawan Motihari
- **Location:** Motihari Kachari, Bihar, India
- **Pin Code:** 845401
- **Timing:** Morning 6:00 AM – 8:00 AM | Evening 4:00 PM – 7:00 PM | Sunday Closed
