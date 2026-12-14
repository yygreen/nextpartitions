import { createFileRoute } from '@tanstack/react-router'
import { getServiceArea } from '@/directory/server'
import { breadcrumbLd, MAIN_SITE, pageHead } from '@/directory/seo'
import { ServiceAreaView } from '@/directory/views'

// /: every state's installer hub. Kept apart from the main site's /service-area/[city]/ buy pages.
export const Route = createFileRoute('/')({
  loader: () => getServiceArea(),
  head: ({ loaderData }) => pageHead({
    title: 'Bathroom Partition Installers by State | Next Partitions',
    description: 'Checked, insured installers for commercial toilet partitions bought from Next Partitions, and who may install partitions in each state.',
    path: '/', sample: loaderData?.sample ?? true,
    jsonLd: [breadcrumbLd([{ name: 'Home', path: MAIN_SITE + '/' }, { name: 'Installers', path: '/' }])],
  }),
  component: () => <ServiceAreaView {...Route.useLoaderData()} />,
})
