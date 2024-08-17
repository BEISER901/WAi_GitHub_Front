/** @type {import('next').NextConfig} */

module.exports = {
  reactStrictMode: false,
  experimental: {
    scrollRestoration: true,
  },
  images: {
    unoptimized: true,
    domains: [
      "downloader.disk.yandex.ru",
      "www.downloader.disk.yandex.ru"
    ]
  }
}
