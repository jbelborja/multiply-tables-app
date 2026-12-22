import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Modal, Platform, Pressable, Text, View } from 'react-native';
import {
  AndroidReleaseInfo,
  AndroidUpdateDownloader,
  DownloadProgress,
  checkForAndroidUpdate,
  createAndroidUpdateDownloader,
  getInstalledAppVersion,
  openApkInBrowser,
} from '../services/appUpdate';

type UpdateStatus = 'available' | 'downloading' | 'installing' | 'error';

function formatMegabytes(bytes: number): string {
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/**
 * Checks for a newer Android APK release on GitHub Releases and guides the user
 * through downloading and launching the package installer.
 */
export default function AndroidUpdateModal() {
  const [release, setRelease] = useState<AndroidReleaseInfo | null>(null);
  const [status, setStatus] = useState<UpdateStatus>('available');
  const [progress, setProgress] = useState<DownloadProgress | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const downloaderRef = useRef<AndroidUpdateDownloader | null>(null);
  const mountedRef = useRef(true);

  useEffect(() => {
    if (Platform.OS !== 'android') {
      return;
    }

    mountedRef.current = true;
    void checkForAndroidUpdate().then((update) => {
      if (mountedRef.current && update) {
        setRelease(update);
        setStatus('available');
      }
    });

    return () => {
      mountedRef.current = false;
      const active = downloaderRef.current;
      downloaderRef.current = null;
      if (active) {
        void active.cancel();
      }
    };
  }, []);

  if (Platform.OS !== 'android' || !release) {
    return null;
  }

  const installedVersion = getInstalledAppVersion();
  const percent =
    progress?.progress !== null && progress?.progress !== undefined
      ? Math.round(progress.progress * 100)
      : null;

  const handleClose = () => {
    if (status === 'downloading') {
      return;
    }
    setRelease(null);
  };

  const handleCancelDownload = async () => {
    const active = downloaderRef.current;
    downloaderRef.current = null;
    if (active) {
      await active.cancel();
    }
    if (mountedRef.current) {
      setProgress(null);
      setStatus('available');
    }
  };

  const handleStartDownload = async () => {
    setErrorMessage(null);
    setProgress(null);
    setStatus('downloading');

    const downloader = createAndroidUpdateDownloader(
      release.apkUrl,
      (nextProgress) => {
        if (mountedRef.current) {
          setProgress(nextProgress);
        }
      },
      () => {
        if (mountedRef.current) {
          setStatus('installing');
        }
      },
    );

    downloaderRef.current = downloader;

    try {
      const outcome = await downloader.start();
      if (!mountedRef.current) return;
      if (outcome === 'installed') {
        setRelease(null);
      } else {
        setProgress(null);
        setStatus('available');
      }
    } catch (error) {
      if (!mountedRef.current) return;
      const message =
        error instanceof Error && error.message
          ? error.message
          : 'No se pudo descargar o abrir el instalador.';
      setErrorMessage(message);
      setStatus('error');
    } finally {
      if (downloaderRef.current === downloader) {
        downloaderRef.current = null;
      }
    }
  };

  const handleOpenBrowser = async () => {
    try {
      await openApkInBrowser(release.apkUrl);
      if (mountedRef.current) {
        setRelease(null);
      }
    } catch {
      if (mountedRef.current) {
        setErrorMessage('No se pudo abrir el navegador para descargar la actualización.');
        setStatus('error');
      }
    }
  };

  return (
    <Modal
      visible
      transparent
      animationType="fade"
      onRequestClose={status === 'downloading' ? () => void handleCancelDownload() : handleClose}
    >
      <View className="flex-1 items-center justify-center bg-black/45 px-6">
        <View className="w-full max-w-[360px] rounded-2xl border border-[#e7ecf6] bg-white p-6">
          <Text className="text-lg font-black text-[#172554]">Nueva versión disponible</Text>
          <Text className="mt-1 text-xs font-bold text-[#4f46e5]">
            v{installedVersion} → v{release.version}
          </Text>

          {status === 'available' && (
            <>
              <Text className="mt-3 text-sm leading-5 text-[#65718a]">
                Hay una actualización disponible. Puedes descargarla e instalarla directamente desde la app.
              </Text>
              <View className="mt-5 flex-row flex-wrap justify-end gap-2.5">
                <Pressable
                  className="rounded-xl border border-[#e7ecf6] bg-[#f5f8ff] px-4 py-2.5"
                  onPress={handleClose}
                >
                  <Text className="text-sm font-bold text-[#65718a]">Más tarde</Text>
                </Pressable>
                <Pressable
                  className="rounded-xl bg-[#4f46e5] px-4 py-2.5"
                  onPress={() => void handleStartDownload()}
                >
                  <Text className="text-sm font-bold text-white">Descargar e instalar</Text>
                </Pressable>
              </View>
            </>
          )}

          {status === 'downloading' && (
            <>
              <Text className="mt-3 text-sm leading-5 text-[#65718a]">
                {percent !== null
                  ? `Descargando actualización… ${percent}%`
                  : 'Descargando actualización…'}
              </Text>
              {percent !== null ? (
                <View className="mt-4 h-2.5 w-full overflow-hidden rounded-full bg-[#e7ecf6]">
                  <View
                    className="h-full rounded-full bg-[#4f46e5]"
                    style={{ width: `${percent}%` }}
                  />
                </View>
              ) : (
                <View className="mt-4 items-center">
                  <ActivityIndicator size="small" color="#4f46e5" />
                </View>
              )}
              {progress && progress.bytesWritten > 0 && (
                <Text className="mt-2 text-center text-xs text-[#65718a]">
                  {progress.totalBytes > 0
                    ? `${formatMegabytes(progress.bytesWritten)} / ${formatMegabytes(progress.totalBytes)}`
                    : `${formatMegabytes(progress.bytesWritten)} descargados`}
                </Text>
              )}
              <View className="mt-5 flex-row justify-end">
                <Pressable
                  className="rounded-xl border border-[#e7ecf6] bg-[#f5f8ff] px-4 py-2.5"
                  onPress={() => void handleCancelDownload()}
                >
                  <Text className="text-sm font-bold text-[#65718a]">Cancelar</Text>
                </Pressable>
              </View>
            </>
          )}

          {status === 'installing' && (
            <View className="mt-4 flex-row items-center gap-3">
              <ActivityIndicator size="small" color="#4f46e5" />
              <Text className="mt-3 text-sm leading-5 text-[#65718a]">
                Abriendo el instalador de Android…
              </Text>
            </View>
          )}

          {status === 'error' && (
            <>
              <Text className="mt-3 text-sm leading-5 text-[#dc2626]">
                {errorMessage ?? 'Ocurrió un error al actualizar la aplicación.'}
              </Text>
              <View className="mt-4 gap-2">
                <Pressable
                  className="items-center rounded-xl bg-[#4f46e5] px-4 py-2.5"
                  onPress={() => void handleOpenBrowser()}
                >
                  <Text className="text-sm font-bold text-white">Abrir en navegador</Text>
                </Pressable>
                <View className="mt-5 flex-row flex-wrap justify-end gap-2.5">
                  <Pressable
                    className="rounded-xl border border-[#e7ecf6] bg-[#f5f8ff] px-4 py-2.5"
                    onPress={handleClose}
                  >
                    <Text className="text-sm font-bold text-[#65718a]">Cerrar</Text>
                  </Pressable>
                  <Pressable
                    className="rounded-xl border border-[#4f46e5] bg-white px-4 py-2.5"
                    onPress={() => void handleStartDownload()}
                  >
                    <Text className="text-sm font-bold text-[#4f46e5]">Reintentar</Text>
                  </Pressable>
                </View>
              </View>
            </>
          )}
        </View>
      </View>
    </Modal>
  );
}
