import { SettingsShell } from './SettingsShell';
import { useUI } from '../../store/ui';

export function AboutPage() {
  const toast = useUI((s) => s.toast);

  const clearCache = async () => {
    try {
      const keys = await caches.keys();
      await Promise.all(keys.filter((k) => k.endsWith(new URL('./', location.href).href)).map((k) => caches.delete(k)));
      toast('缓存已清除，重新加载后生效');
    } catch {
      toast('当前环境无缓存可清', 'info');
    }
  };

  return (
    <SettingsShell title="关于">
      <div className="px-3 pt-3 space-y-3">
        <div className="bg-card rounded-2xl p-6 text-center">
          <img src="./apple-touch-icon.png" alt="" className="mx-auto w-16 h-16 rounded-2xl mb-3" />
          <h2 className="font-bold">琳琳记账</h2>
          <p className="text-xs text-ink-3 mt-1">v{__APP_VERSION__} · 个人版</p>
          <p className="text-xs text-ink-3 mt-4 leading-5">
            账本仅保存在本机，请定期导出备份。
            <br />
            基于 <a className="underline" href="./LICENSE.txt">Shark Ledger · MIT</a>
          </p>
        </div>
        <div className="bg-card rounded-2xl">
          <button className="w-full px-4 py-4 text-left text-sm" onClick={() => void clearCache()}>
            清除缓存
          </button>
        </div>
      </div>
    </SettingsShell>
  );
}
