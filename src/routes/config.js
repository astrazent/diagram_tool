import { lazy } from 'react'

const MindMap = lazy(() => import('../pages/MindMap'))
const FlowChart = lazy(() => import('../pages/FlowChart'))
const NotFound = lazy(() => import('../pages/NotFound'))

export const publicRoutes = [
    {
        path: '/mindmap',
        component: MindMap,
        title: 'Mind map',
        layout: null,
    },
    {
        path: '/flowchart',
        component: FlowChart,
        title: 'Flow chart',
        layout: null,
    }
]

export const fallbackRoute = {
    path: '*',
    component: NotFound,
    title: '404 - Không tìm thấy',
    layout: null,
}
