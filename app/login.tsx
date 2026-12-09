import { Redirect } from 'expo-router';
import { useSessao } from '@/src/contexts/SessaoContext';
import { CriarSenhaForm } from '@/src/components/auth/CriarSenhaForm';
import { EntrarForm } from '@/src/components/auth/EntrarForm';

export default function LoginScreen() {
  const { estado } = useSessao();

  if (estado === 'carregando') return null;
  if (estado === 'logado') return <Redirect href="/" />;
  return estado === 'semSenha' ? <CriarSenhaForm /> : <EntrarForm />;
}