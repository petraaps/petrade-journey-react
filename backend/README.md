# PeTrade Journey API

REST API NestJS dengan PostgreSQL dan Prisma ORM 7.10.0. Entitas utama: Trade. Database: `petrade_journey`.

Isi `DATABASE_URL` dan `JWT_SECRET` pada `backend/.env`. Secret harus unik dan minimal 32 byte. Jalankan dari folder backend:

```powershell
npm.cmd install
npx.cmd prisma migrate deploy
npm.cmd run build
npm.cmd run start:dev
```

API berjalan pada http://localhost:3001. Gunakan `POST /auth/register` dan `POST /auth/login` untuk mendapatkan akses ke `/trades`. Setiap request ke `/trades` memerlukan header `Authorization: Bearer <token>`. Helmet memasang security header pada respons API. Panduan tersedia di [README utama](../README.md).
