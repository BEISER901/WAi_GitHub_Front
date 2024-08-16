/** @type {import('next').NextConfig} */

module.exports = {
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
