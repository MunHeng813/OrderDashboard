<script setup lang="ts">
import { useAuthForm } from '../composables/useAuthForm';

const { isRegister, form, fieldErrors, isSubmitting, errorMessage, toggleMode, submit } = useAuthForm();
</script>

<template>
  <section class="card auth-card" aria-labelledby="auth-title">
    <h2 id="auth-title">{{ isRegister ? 'Create account' : 'Log in' }}</h2>

    <p v-if="errorMessage" class="alert" role="alert">{{ errorMessage }}</p>

    <form novalidate @submit.prevent="submit">
      <div class="field">
        <label for="auth-email">Email</label>
        <input
          id="auth-email"
          v-model.trim="form.email"
          type="email"
          autocomplete="username"
          :aria-invalid="fieldErrors.email !== ''"
          :aria-describedby="fieldErrors.email ? 'auth-email-error' : undefined"
        />
        <p v-if="fieldErrors.email" id="auth-email-error" class="field-error">{{ fieldErrors.email }}</p>
      </div>

      <div class="field">
        <label for="auth-password">Password</label>
        <input
          id="auth-password"
          v-model="form.password"
          type="password"
          :autocomplete="isRegister ? 'new-password' : 'current-password'"
          :aria-invalid="fieldErrors.password !== ''"
          :aria-describedby="fieldErrors.password ? 'auth-password-error' : undefined"
        />
        <p v-if="fieldErrors.password" id="auth-password-error" class="field-error">{{ fieldErrors.password }}</p>
      </div>

      <button type="submit" :disabled="isSubmitting">
        {{ isSubmitting ? 'Please wait…' : isRegister ? 'Create account' : 'Log in' }}
      </button>
    </form>

    <p class="switch-mode">
      <button type="button" class="link" @click="toggleMode">
        {{ isRegister ? 'Already have an account? Log in' : "Don't have an account? Create one" }}
      </button>
    </p>
  </section>
</template>