// "Casca" Expo do app da Policlínica: abre o app web (servido pelo `npm start` da pasta de cima)
// dentro de uma WebView, para testar no Expo Go do celular ou num emulador.
import { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, AppState, BackHandler, Linking, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { WebView } from 'react-native-webview';
import Constants from 'expo-constants';

const VERDE = '#0b5d2a';
const PORTA_DO_APP = 5173;

// Endereço do app: o de "extra.appUrl" no app.json, se preenchido; senão, o mesmo computador
// que está rodando o Expo (o celular já sabe o IP dele), na porta 5173.
// Num app instalado sem o Expo (ex.: rodado pelo Android Studio no emulador), não há esse IP:
// no emulador Android, 10.0.2.2 é o computador.
function enderecoDoApp() {
  const fixo = Constants.expoConfig?.extra?.appUrl;
  if (fixo) return fixo;
  const host = (Constants.expoConfig?.hostUri || '').split(':')[0];
  const padrao = Platform.OS === 'android' ? '10.0.2.2' : 'localhost';
  return `http://${host || padrao}:${PORTA_DO_APP}/`;
}

function Tela() {
  const url = useRef(enderecoDoApp()).current;
  const web = useRef(null);
  const [podeVoltar, setPodeVoltar] = useState(false);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState(null);

  // botão "voltar" do Android navega dentro do app antes de fechar
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (podeVoltar && web.current) { web.current.goBack(); return true; }
      return false;
    });
    return () => sub.remove();
  }, [podeVoltar]);

  // voltou para o app depois de mais de 1 minuto fora: mostra o vídeo de abertura de novo
  useEffect(() => {
    let saiuEm = 0;
    const sub = AppState.addEventListener('change', (estado) => {
      if (estado === 'background') saiuEm = Date.now();
      else if (estado === 'active' && saiuEm && Date.now() - saiuEm > 60000) {
        web.current?.injectJavaScript('window.mostrarAbertura && window.mostrarAbertura(true); true;');
      }
      if (estado === 'active') saiuEm = 0;
    });
    return () => sub.remove();
  }, []);

  // links de fora do app (WhatsApp, telefone, outros sites) abrem no aplicativo certo do celular
  const filtrarLinks = useCallback((req) => {
    if (req.url.startsWith(url) || /^(about|data|blob):/.test(req.url)) return true;
    Linking.openURL(req.url).catch(() => {});
    return false;
  }, [url]);

  const tentarDeNovo = () => { setErro(null); setCarregando(true); web.current?.reload(); };

  return (
    <SafeAreaView style={styles.fundo} edges={['top', 'bottom']}>
      <StatusBar style="light" backgroundColor={VERDE} />
      {erro ? (
        <View style={styles.centro}>
          <Text style={styles.titulo}>Não consegui abrir o app</Text>
          <Text style={styles.texto}>Endereço: {url}</Text>
          <Text style={styles.texto}>
            Confira se o servidor está ligado no computador (npm start na pasta do app) e se o celular está na mesma
            rede Wi-Fi. No Windows, permita o Node.js no firewall para redes privadas.
          </Text>
          <Text style={styles.detalhe}>{erro}</Text>
          <Pressable style={styles.botao} onPress={tentarDeNovo}>
            <Text style={styles.botaoTxt}>Tentar de novo</Text>
          </Pressable>
        </View>
      ) : (
        <WebView
          ref={web}
          source={{ uri: url }}
          style={styles.web}
          originWhitelist={['*']}
          javaScriptEnabled
          domStorageEnabled
          mediaPlaybackRequiresUserAction={false}
          allowsInlineMediaPlayback
          cacheEnabled={false}
          setSupportMultipleWindows={false}
          allowsBackForwardNavigationGestures
          pullToRefreshEnabled
          onShouldStartLoadWithRequest={filtrarLinks}
          onNavigationStateChange={(s) => setPodeVoltar(s.canGoBack)}
          onLoadEnd={() => {
            setCarregando(false);
            // a página aparece agora: o vídeo de abertura recomeça do início
            web.current?.injectJavaScript('window.reiniciarAbertura && window.reiniciarAbertura(); true;');
          }}
          onError={(e) => setErro(e.nativeEvent.description || 'Erro de conexão')}
          onHttpError={(e) => setErro(`O servidor respondeu ${e.nativeEvent.statusCode}`)}
          onRenderProcessGone={() => web.current?.reload()}
          onContentProcessDidTerminate={() => web.current?.reload()}
        />
      )}
      {carregando && !erro && (
        <View style={[StyleSheet.absoluteFill, styles.centro, styles.splash]}>
          <ActivityIndicator size="large" color="#fff" />
          <Text style={styles.splashTxt}>Policlínica São Francisco de Paula</Text>
        </View>
      )}
    </SafeAreaView>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <Tela />
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  fundo: { flex: 1, backgroundColor: VERDE },
  web: { flex: 1, backgroundColor: '#f3f7f4' },
  centro: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, backgroundColor: '#f3f7f4' },
  splash: { backgroundColor: VERDE },
  splashTxt: { color: '#fff', marginTop: 14, fontSize: 15, fontWeight: '700' },
  titulo: { fontSize: 20, fontWeight: '800', color: '#10281a', marginBottom: 10, textAlign: 'center' },
  texto: { fontSize: 14, color: '#4f6155', textAlign: 'center', marginBottom: 8, lineHeight: 20 },
  detalhe: { fontSize: 12, color: '#8a9a90', textAlign: 'center', marginBottom: 16 },
  botao: { backgroundColor: VERDE, paddingVertical: 12, paddingHorizontal: 24, borderRadius: 12 },
  botaoTxt: { color: '#fff', fontWeight: '800', fontSize: 15 },
});
