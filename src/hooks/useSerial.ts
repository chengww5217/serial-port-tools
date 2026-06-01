import { useCallback, useEffect, useRef, useState } from 'react';
import { detectSerialSupport } from '../utils/serialSupport';

export type SerialConfig = {
  baudRate: number;
  dataBits: 7 | 8;
  stopBits: 1 | 2;
  parity: 'none' | 'even' | 'odd';
  flowControl: 'none' | 'hardware';
};

export type SerialStatus = 'disconnected' | 'connecting' | 'connected';

type OnLineHandler = (line: string, raw: Uint8Array) => void;
type OnErrorHandler = (err: Error) => void;

export function useSerial(onLine: OnLineHandler, onError?: OnErrorHandler) {
  const [status, setStatus] = useState<SerialStatus>('disconnected');
  const [portInfo, setPortInfo] = useState<string>('');
  const portRef = useRef<SerialPort | null>(null);
  const readerRef = useRef<ReadableStreamDefaultReader<Uint8Array> | null>(null);
  const keepReadingRef = useRef(false);
  const onLineRef = useRef(onLine);
  const onErrorRef = useRef(onError);

  useEffect(() => {
    onLineRef.current = onLine;
  }, [onLine]);
  useEffect(() => {
    onErrorRef.current = onError;
  }, [onError]);

  // 在渲染期固定一次：支持性在页面生命周期内不会变，避免每次 render 重复探测。
  const [support] = useState(detectSerialSupport);
  const isSupported = support.supported;

  const readLoop = useCallback(async () => {
    const port = portRef.current;
    if (!port || !port.readable) return;
    const reader = port.readable.getReader();
    readerRef.current = reader;
    const decoder = new TextDecoder('utf-8', { fatal: false });
    let textBuffer = '';
    let byteBuffer: number[] = [];
    let lost = false;
    try {
      while (keepReadingRef.current) {
        const { value, done } = await reader.read();
        if (done) break;
        if (!value) continue;
        textBuffer += decoder.decode(value, { stream: true });
        for (let i = 0; i < value.length; i++) byteBuffer.push(value[i]);

        let idx: number;
        // Split buffer at every \r or \n
        while ((idx = findLineTerminator(textBuffer)) !== -1) {
          const line = textBuffer.slice(0, idx);
          // count bytes up to and including the terminator
          const terminatorChar = textBuffer[idx];
          const consumedText = textBuffer.slice(0, idx + 1);
          let consumedBytes = new TextEncoder().encode(consumedText).length;
          // handle \r\n together
          if (terminatorChar === '\r' && textBuffer[idx + 1] === '\n') {
            consumedBytes += 1;
            textBuffer = textBuffer.slice(idx + 2);
          } else {
            textBuffer = textBuffer.slice(idx + 1);
          }
          const rawBytes = Uint8Array.from(byteBuffer.slice(0, consumedBytes));
          byteBuffer = byteBuffer.slice(consumedBytes);
          if (line.length > 0) onLineRef.current(line, rawBytes);
        }
      }
    } catch (e) {
      if (keepReadingRef.current) {
        onErrorRef.current?.(e as Error);
        lost = true;
      }
    } finally {
      try {
        reader.releaseLock();
      } catch {
        /* ignore */
      }
      readerRef.current = null;
    }
    // 设备被拔出 / 断开等硬件错误：读取循环无法恢复，主动收尾以同步 UI 状态
    if (lost) {
      keepReadingRef.current = false;
      try {
        await portRef.current?.close();
      } catch {
        /* ignore */
      }
      portRef.current = null;
      setStatus('disconnected');
      setPortInfo('');
    }
  }, []);

  const connect = useCallback(
    async (config: SerialConfig) => {
      if (!isSupported) {
        throw new Error(support.message);
      }
      setStatus('connecting');
      try {
        const port = await navigator.serial.requestPort();
        await port.open({
          baudRate: config.baudRate,
          dataBits: config.dataBits,
          stopBits: config.stopBits,
          parity: config.parity,
          flowControl: config.flowControl,
        });
        portRef.current = port;
        keepReadingRef.current = true;
        const info = port.getInfo();
        const infoStr =
          info.usbVendorId !== undefined
            ? `USB VID:${info.usbVendorId.toString(16).padStart(4, '0')} PID:${(
                info.usbProductId ?? 0
              )
                .toString(16)
                .padStart(4, '0')}`
            : '串口';
        setPortInfo(infoStr);
        setStatus('connected');
        readLoop();
      } catch (e) {
        setStatus('disconnected');
        throw e;
      }
    },
    [isSupported, support.message, readLoop],
  );

  const disconnect = useCallback(async () => {
    keepReadingRef.current = false;
    try {
      await readerRef.current?.cancel();
    } catch {
      /* ignore */
    }
    try {
      await portRef.current?.close();
    } catch {
      /* ignore */
    }
    portRef.current = null;
    readerRef.current = null;
    setStatus('disconnected');
    setPortInfo('');
  }, []);

  const write = useCallback(async (bytes: Uint8Array) => {
    const port = portRef.current;
    if (!port || !port.writable) throw new Error('串口未连接');
    const writer = port.writable.getWriter();
    try {
      await writer.write(bytes);
    } finally {
      writer.releaseLock();
    }
  }, []);

  const writeText = useCallback(
    async (text: string) => {
      await write(new TextEncoder().encode(text));
    },
    [write],
  );

  useEffect(() => {
    return () => {
      keepReadingRef.current = false;
      readerRef.current?.cancel().catch(() => void 0);
      portRef.current?.close().catch(() => void 0);
    };
  }, []);

  return {
    status,
    portInfo,
    isSupported,
    support,
    connect,
    disconnect,
    write,
    writeText,
  };
}

function findLineTerminator(s: string): number {
  for (let i = 0; i < s.length; i++) {
    if (s[i] === '\r' || s[i] === '\n') return i;
  }
  return -1;
}
