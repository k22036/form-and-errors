import { errorStatuses } from "@/lib/constants/errors";

const errorLinks = errorStatuses.map((status) => ({
  href: `/api/error?status=${status}`,
  label: `エラーコード ${status} ページ`,
  description: `/api/error?status=${status}`,
}));

const timeoutLink = {
  href: "/api/timeout",
  label: "タイムアウトページ",
  description: "/api/timeout",
};

// エラー・タイムアウトAPIはクリック時のみ呼び出すため、Next.jsのLinkを使用しない。
const ErrorTimeoutPageList: React.FC = () => (
  <section className="w-full mt-12">
    <h2 className="text-xl font-semibold mb-6 text-blue-700 dark:text-blue-300 text-center">
      エラー＆タイムアウトページ一覧
    </h2>
    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      {errorLinks.map((link) => (
        <li key={link.href}>
          <a href={link.href}>
            <div className="p-5 rounded-lg bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 transition cursor-pointer shadow flex flex-col items-center">
              <span className="text-zinc-800 dark:text-zinc-100 font-medium text-lg">
                {link.label}
              </span>
              <span className="text-xs text-zinc-400 mt-1">
                {link.description}
              </span>
            </div>
          </a>
        </li>
      ))}
      <li>
        <a href={timeoutLink.href}>
          <div className="p-5 rounded-lg bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 transition cursor-pointer shadow flex flex-col items-center">
            <span className="text-zinc-800 dark:text-zinc-100 font-medium text-lg">
              {timeoutLink.label}
            </span>
            <span className="text-xs text-zinc-400 mt-1">
              {timeoutLink.description}
            </span>
          </div>
        </a>
      </li>
    </ul>
  </section>
);

export default ErrorTimeoutPageList;
