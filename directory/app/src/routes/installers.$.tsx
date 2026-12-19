import { createFileRoute, redirect } from '@tanstack/react-router'

// Old addresses (/installers/texas/) from before the directory got its own subdomain: send them to the new ones.
export const Route = createFileRoute('/installers/$')({
  beforeLoad: ({ params }) => {
    const rest = (params._splat ?? '').replace(/\/+$/, '')
    throw redirect({ href: rest ? `/${rest}/` : '/', statusCode: 301 } as Parameters<typeof redirect>[0])
  },
})
