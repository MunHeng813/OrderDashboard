import { computed, reactive, ref } from 'vue';
import { useAuthStore } from '../stores/auth.store';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_PASSWORD_LENGTH = 8;

export const useAuthForm = () => {
  const authStore = useAuthStore();

  const mode = ref<'login' | 'register'>('login');
  const isRegister = computed(() => mode.value === 'register');

  const form = reactive({ email: '', password: '' });
  const fieldErrors = reactive({ email: '', password: '' });

  const validatePassword = (password: string): string => {
    if (!isRegister.value) {
      return password.length > 0 ? '' : 'Password is required.';
    }
    if (password.length < MIN_PASSWORD_LENGTH) {
      return `Password must be at least ${MIN_PASSWORD_LENGTH} characters.`;
    }
    if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) {
      return 'Password must include at least one letter and one number.';
    }
    return '';
  };

  const validate = (): boolean => {
    fieldErrors.email = EMAIL_PATTERN.test(form.email.trim()) ? '' : 'Enter a valid email address.';
    fieldErrors.password = validatePassword(form.password);
    return fieldErrors.email === '' && fieldErrors.password === '';
  };

  const toggleMode = (): void => {
    mode.value = isRegister.value ? 'login' : 'register';
    authStore.clearError();
  };

  const submit = async (): Promise<void> => {
    if (!validate()) {
      return;
    }
    const credentials = { email: form.email.trim(), password: form.password };
    if (isRegister.value) {
      await authStore.register(credentials);
    } else {
      await authStore.login(credentials);
    }
  };

  return {
    isRegister,
    form,
    fieldErrors,
    isSubmitting: computed(() => authStore.isLoading),
    errorMessage: computed(() => authStore.errorMessage),
    toggleMode,
    submit,
  };
};