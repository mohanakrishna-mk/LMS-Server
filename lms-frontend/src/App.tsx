import { Provider } from 'react-redux';
import { store } from '@/app/store';
import { AppRouter } from '@/routes/AppRouter';
import { Toaster } from 'react-hot-toast';

export default function App() {
  return (
    <Provider store={store}>
      <AppRouter />
      <Toaster position="top-right" toastOptions={{
        duration: 3000,
        style: { fontSize: '14px', borderRadius: '8px' },
      }} />
    </Provider>
  );
}
