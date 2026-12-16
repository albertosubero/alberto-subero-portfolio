// Acto 2: el mismo componente (pintar el perfil) escrito en tres épocas del frontend.

import { currentLang } from '../i18n'

// El idioma no cambia sin recargar, así que los textos del terminal se
// resuelven una vez aquí y el resto del acto sigue viendo cadenas normales.
const L = (es: string, en: string) => (currentLang() === 'es' ? es : en)

export type EraId = 'jquery' | 'angularjs' | 'angular'

export type Era = {
  id: EraId
  name: string
  since: string
  file: string
  code: string
}

export const ERAS: Era[] = [
  {
    id: 'jquery',
    name: 'jQuery',
    since: '2006',
    file: 'cv.js',
    code: `// cv.js
$(document).ready(function () {
  $.ajax({
    url: '/api/profile.php',
    success: function (data) {
      var html = '';
      for (var i = 0; i < data.skills.length; i++) {
        html += '<li>' + data.skills[i] + '</li>';
      }
      $('#skills').html(html);
      $('#name').text(data.name).fadeIn(400);
    }
  });
});`,
  },
  {
    id: 'angularjs',
    name: 'AngularJS',
    since: '2010',
    file: 'profile.controller.js',
    code: `// profile.controller.js
angular.module('cv', [])
  .controller('ProfileCtrl', function ($scope, $http) {
    $scope.skills = [];
    $http.get('/api/profile').then(function (res) {
      $scope.name = res.data.name;
      $scope.skills = res.data.skills;
    });
  });

<!-- profile.html -->
<li ng-repeat="s in skills">{{ s }}</li>`,
  },
  {
    id: 'angular',
    name: 'Angular 17+',
    since: '2023',
    file: 'profile.component.ts',
    code: `// profile.component.ts
@Component({
  selector: 'app-profile',
  template: \`
    <h1>{{ profile().name }}</h1>
    @for (skill of profile().skills; track skill) {
      <li>{{ skill }}</li>
    }
  \`,
})
export class ProfileComponent {
  private api = inject(ProfileService);
  profile = toSignal(this.api.get(), { initialValue: EMPTY });
}`,
  },
]

export type LogLine = { text: string; tone?: 'ok' | 'error' | 'muted' }

/** Salida del terminal en cada paso de la historia. */
export const LOGS = {
  toAngularJs: [
    { text: '$ bower install angular#1.x' },
    { text: L('  descargando angular.js…', '  downloading angular.js…'), tone: 'muted' },
    { text: '✔ two-way data binding', tone: 'ok' },
    { text: L("✔ adiós a los $('#selectores')", "✔ goodbye to $('#selectors')"), tone: 'ok' },
  ],
  failedUpdate: [
    { text: '$ ng update @angular/core@17' },
    { text: '✖ ERROR legacy_code_detected', tone: 'error' },
    { text: L('  AngularJS no se actualiza con un comando:', '  AngularJS does not update with one command:'), tone: 'muted' },
    { text: L('  hay que migrar controladores con $scope', '  $scope controllers have to be migrated'), tone: 'muted' },
  ],
  toAngular: [
    { text: L('$ npm i @angular/upgrade   # app híbrida', '$ npm i @angular/upgrade   # hybrid app') },
    { text: L('✔ controladores → componentes, poco a poco', '✔ controllers → components, step by step'), tone: 'ok' },
    { text: '$ ng generate @angular/core:standalone' },
    { text: '✔ standalone components', tone: 'ok' },
    { text: '$ ng generate @angular/core:control-flow' },
    { text: '✔ *ngFor → @for · *ngIf → @if', tone: 'ok' },
    { text: L('✔ signals · build OK · 0 errores', '✔ signals · build OK · 0 errors'), tone: 'ok' },
  ],
} satisfies Record<string, LogLine[]>
