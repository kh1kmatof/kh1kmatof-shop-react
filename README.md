<div align="center">

# kh1kmatof next

A practice e-commerce storefront built with **Next.js (App Router)**, **React**, **TypeScript**, and **Zustand** as part of a 3-stack comparison with Vue 3 and React (Vite).

![Next.js](https://img.shields.io/badge/Next.js-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Zustand](https://img.shields.io/badge/Zustand-443E38?style=for-the-badge&logoColor=white)

[![Live Demo](https://img.shields.io/badge/Live_Demo-Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)](https://kh1kmatof-shop-next.vercel.app/)
[![Vue 3 Version](https://img.shields.io/badge/Vue_3_Version-4FC08D?style=for-the-badge&logo=vuedotjs&logoColor=white)](https://github.com/kh1kmatof/kh1kmatof-shop-vue)
[![React Version](https://img.shields.io/badge/React_Version-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://github.com/kh1kmatof/kh1kmatof-shop-react)

</div>

---

## About

Built as a portfolio learning project using the [DummyJSON API](https://dummyjson.com/). It covers server-fetched product catalog and detail pages, live debounced search, category/price/sort filtering, persistent cart & favourites (`localStorage`), mock orders with reviews, and `UZ / RU` localization.

## Same Store, Three Stacks

| Aspect | [`kh1kmatof-shop-vue`](https://github.com/kh1kmatof/kh1kmatof-shop-vue) | [`kh1kmatof-shop-react`](https://github.com/kh1kmatof/kh1kmatof-shop-react) | `kh1kmatof-shop-next` (this repo) |
| :--- | :--- | :--- | :--- |
| Framework | Vue 3 + Vite | React + Vite | Next.js (App Router) |
| Rendering | Client-side SPA | Client-side SPA | SSR + Client Components |
| Language | JavaScript | TypeScript | TypeScript |
| State | Pinia | Zustand | Zustand |
| Routing | Vue Router | React Router | File-based App Router |

## Run Locally

```bash
git clone [https://github.com/kh1kmatof/kh1kmatof-shop-next.git](https://github.com/kh1kmatof/kh1kmatof-shop-next.git)
cd kh1kmatof-shop-next
npm install
npm run dev
