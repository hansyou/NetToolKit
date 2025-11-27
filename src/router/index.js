import { createRouter, createWebHistory } from 'vue-router'

const routes = [
  {
    path: '/',
    redirect: '/network'
  },
  {
    path: '/network',
    name: 'Network',
    component: () => import('../views/NetworkView.vue'),
    children: [
      {
        path: '',
        redirect: '/network/website-check'
      },
      {
        path: 'website-check',
        name: 'WebsiteCheck',
        component: () => import('../components/network/WebsiteCheck.vue')
      },
      {
        path: 'ipv4-address-query',
        name: 'IPv4AddressQuery',
        component: () => import('../components/network/IPv4AddressQuery.vue')
      },
      {
        path: 'ipv4-dns',
        name: 'IPv4DNS',
        component: () => import('../components/network/IPv4DNS.vue')
      },
      {
        path: 'ipv4-subnet-calc',
        name: 'IPv4SubnetCalc',
        component: () => import('../components/network/IPv4SubnetCalc.vue')
      },
      {
        path: 'ipv4-ping',
        name: 'IPv4Ping',
        component: () => import('../components/network/IPv4Ping.vue')
      },
      {
        path: 'ipv6-check',
        name: 'IPv6AddressQuery',
        component: () => import('../components/network/IPv6AddressQuery.vue')
      },
      {
        path: 'ipv6-ping',
        name: 'IPv6Ping',
        component: () => import('../components/network/IPv6Ping.vue')
      },
      {
        path: 'ipv6-dns',
        name: 'IPv6DNS',
        component: () => import('../components/network/IPv6DNS.vue')
      }
    ]
  },
  {
    path: '/document',
    name: 'Document',
    component: () => import('../views/DocumentView.vue'),
    children: [
      {
        path: '',
        redirect: '/document/markdown-editor'
      },
      {
        path: 'markdown-editor',
        name: 'MarkdownEditor',
        component: () => import('../components/document/MarkdownEditor.vue')
      },
      {
        path: 'json-formatter',
        name: 'JsonFormatter',
        component: () => import('../components/document/JsonFormatter.vue')
      },
      {
        path: 'word-to-pdf',
        name: 'WordToPdf',
        component: () => import('../components/document/WordToPdfConverter.vue')
      },
      {
        path: 'image-converter',
        name: 'ImageConverter',
        component: () => import('../components/document/ImageFormatConverter.vue')
      }
    ]
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router