//Точка входа JavaScript-приложения

import { mount } from 'svelte';
import App from './App.svelte';
import './styles/app.css';
import './styles/students.css';
import './styles/forms.css';
import './styles/auth.css';
import './styles/components.css';

mount(App, { target: document.getElementById('app') });
