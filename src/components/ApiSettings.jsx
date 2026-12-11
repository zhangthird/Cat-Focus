import React from 'react';
import { requestCoach } from '../utils/llm';

export default function ApiSettings({ config, setConfig, remember, setRemember, language }) {
  const zh = language === 'zh';
  const [status, setStatus] = React.useState('');
  const [busy, setBusy] = React.useState(false);
  const active = React.useRef(null);
  React.useEffect(() => () => active.current?.abort(), []);
  const change = (key, value) => {
    active.current?.abort();
    setStatus('');
    setConfig((c) => ({ ...c, [key]: value }));
  };

  const inputStyle = {
    display: 'block',
    width: '100%',
    padding: '9px 12px',
    border: '1px solid rgba(255, 255, 255, 0.14)',
    borderRadius: '12px',
    background: 'rgba(0, 0, 0, 0.14)',
    marginTop: '6px',
    color: 'inherit',
    fontFamily: 'ui-monospace, SFMono-Regular, Consolas, "Liberation Mono", monospace',
    fontSize: '13px',
    lineHeight: 1.4,
    outline: 'none',
  };

  return (
    <div
      className="cf-glass-card font-hand"
      style={{ padding: '14px', display: 'flex', flexDirection: 'column', gap: '12px' }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px' }}>
        <span style={{ fontSize: '14px', fontWeight: 700 }}>
          {zh ? '大模型 API（OpenAI 兼容）' : 'Model API (OpenAI compatible)'}
        </span>
        <button
          type="button"
          onClick={() => change('enabled', !config.enabled)}
          style={{
            width: '42px',
            height: '24px',
            borderRadius: '9999px',
            backgroundColor: config.enabled ? '#8BC34A' : 'rgba(128,128,128,0.32)',
            position: 'relative',
            flexShrink: 0,
            transition: 'background-color 0.18s ease',
          }}
          aria-label={zh ? '启用大模型猫猫教练' : 'Enable AI cat coach'}
        >
          <span
            style={{
              position: 'absolute',
              top: '3px',
              left: config.enabled ? '21px' : '3px',
              width: '18px',
              height: '18px',
              borderRadius: '9999px',
              backgroundColor: '#FFFFFF',
              boxShadow: '0 1px 3px rgba(0,0,0,0.25)',
              transition: 'left 0.18s ease',
            }}
          />
        </button>
      </div>

      <label style={{ fontSize: '13px', opacity: 0.9 }}>
        Base URL
        <input
          style={inputStyle}
          type="url"
          placeholder="https://your-provider.example/v1"
          value={config.baseUrl}
          onChange={(e) => change('baseUrl', e.target.value)}
        />
      </label>

      <label style={{ fontSize: '13px', opacity: 0.9 }}>
        {zh ? '模型名称' : 'Model'}
        <input
          style={inputStyle}
          value={config.model}
          placeholder="model-name"
          onChange={(e) => change('model', e.target.value)}
        />
      </label>

      <label style={{ fontSize: '13px', opacity: 0.9 }}>
        API Key
        <input
          style={inputStyle}
          type="password"
          autoComplete="off"
          value={config.apiKey}
          placeholder={zh ? '免鉴权服务可留空' : 'Optional for unauthenticated APIs'}
          onChange={(e) => change('apiKey', e.target.value)}
        />
      </label>

      <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', opacity: 0.85 }}>
        <input
          type="checkbox"
          checked={remember}
          onChange={(e) => setRemember(e.target.checked)}
        />
        <span>{zh ? '在本机记住密钥（不包含在备份中）' : 'Remember key locally (excluded from backups)'}</span>
      </label>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '10px' }}>
        <button
          type="button"
          disabled={busy}
          onClick={async () => {
            if (active.current) return;
            const controller = new AbortController();
            active.current = controller;
            setBusy(true);
            setStatus('');
            try {
              await requestCoach(config, 'Say hello briefly.', 25, language, controller.signal);
              if (!controller.signal.aborted) setStatus(zh ? '✅ 连接成功' : '✅ Connected');
            } catch (e) {
              if (!controller.signal.aborted) setStatus(e.message);
            } finally {
              active.current = null;
              setBusy(false);
            }
          }}
          style={{
            padding: '9px 12px',
            borderRadius: '9999px',
            backgroundColor: 'rgba(156, 204, 101, 0.25)',
            border: '1px solid rgba(156, 204, 101, 0.5)',
            fontSize: '13px',
            fontWeight: 700,
          }}
        >
          {busy ? (zh ? '测试中…' : 'Testing…') : (zh ? '测试连接' : 'Test connection')}
        </button>
        <button
          type="button"
          onClick={() => {
            change('apiKey', '');
            setRemember(false);
          }}
          style={{
            padding: '9px 12px',
            borderRadius: '9999px',
            backgroundColor: 'rgba(255, 255, 255, 0.1)',
            border: '1px solid rgba(255, 255, 255, 0.12)',
            fontSize: '13px',
          }}
        >
          {zh ? '清除密钥' : 'Clear key'}
        </button>
      </div>

      {status && (
        <p role="status" style={{ fontSize: '12.5px', opacity: 0.9, overflowWrap: 'anywhere' }}>
          {status}
        </p>
      )}
    </div>
  );
}
