/** @type {import('next').NextConfig} */
const nextConfig = {
  async redirects() {
    return [
      {
        // 旧形式 /spot?id=123 を静的ルート /spot/123 へ恒久リダイレクト。
        // 文字クラスは [0-9] で書く。"\d" は JS の文字列リテラルでは
        // 無効なエスケープとして d に潰れてしまうため。
        source: "/spot",
        has: [{ type: "query", key: "id", value: "(?<spotId>[0-9]+)" }],
        destination: "/spot/:spotId",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
