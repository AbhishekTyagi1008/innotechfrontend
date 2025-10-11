
export default {
  bootstrap: () => import('./main.server.mjs').then(m => m.default),
  inlineCriticalCss: true,
  baseHref: '/',
  locale: undefined,
  routes: [
  {
    "renderMode": 2,
    "route": "/"
  },
  {
    "renderMode": 1,
    "route": "/login"
  },
  {
    "renderMode": 2,
    "route": "/student"
  },
  {
    "renderMode": 2,
    "route": "/team"
  },
  {
    "renderMode": 2,
    "route": "/view-team"
  }
],
  entryPointToBrowserMapping: undefined,
  assets: {
    'index.csr.html': {size: 14087, hash: '2567fc50f9396729d4f4b7fe98eaf94113637b6ea66c800d69767e23de0760a8', text: () => import('./assets-chunks/index_csr_html.mjs').then(m => m.default)},
    'index.server.html': {size: 2308, hash: '21a7591351554f24eaef8f8a9895f0a7f9a79fb88bf0de6883d9348c2033affd', text: () => import('./assets-chunks/index_server_html.mjs').then(m => m.default)},
    'view-team/index.html': {size: 42010, hash: '989b2f4391d8dce523eaef41efa3d48bb9aaa69cb57b32ead8bcaac1caf2035d', text: () => import('./assets-chunks/view-team_index_html.mjs').then(m => m.default)},
    'student/index.html': {size: 52843, hash: '9fae99c0312f50a5baa18dc32e29ec3ec3bc6611d8e75c4e50bea6e329a04780', text: () => import('./assets-chunks/student_index_html.mjs').then(m => m.default)},
    'team/index.html': {size: 108856, hash: '27a4e638f9a97030705b050bd39f1a2a590a7eacecbf4849af2f065335ebf711', text: () => import('./assets-chunks/team_index_html.mjs').then(m => m.default)},
    'index.html': {size: 116819, hash: '615984a84755fd2daed5cf26b9c021e457100982192d539b28e7bcf3f1a3231a', text: () => import('./assets-chunks/index_html.mjs').then(m => m.default)},
    'styles-DQ6JCAGZ.css': {size: 57700, hash: '/W06+n9V0Rw', text: () => import('./assets-chunks/styles-DQ6JCAGZ_css.mjs').then(m => m.default)}
  },
};
