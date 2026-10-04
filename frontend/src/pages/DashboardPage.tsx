import { useQuery } from '@tanstack/react-query'
import { Container, Title, Button, Stack, Group, Card, Text, Badge, Grid } from '@mantine/core'
import { useAuth } from '../contexts/AuthContext'
import { api } from '../api/client'
import { useNavigate } from 'react-router-dom'
import { notifications } from '@mantine/notifications'

export default function DashboardPage() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const { data: projects = [] } = useQuery({
    queryKey: ['projects'],
    queryFn: async () => {
      const res = await api.get('/projects')
      return res.data
    },
  })

  const { data: containers = [] } = useQuery({
    queryKey: ['containers'],
    queryFn: async () => {
      const res = await api.get('/containers')
      return res.data
    },
  })

  return (
    <Container size="xl">
      <Group justify="space-between" mb="xl">
        <Title>Deployer</Title>
        <Group>
          <Text>{user?.email}</Text>
          <Button variant="light" onClick={logout}>
            Logout
          </Button>
        </Group>
      </Group>

      <Stack gap="md">
        <Group justify="space-between">
          <Title order={2}>Projects</Title>
          <Button onClick={() => navigate('/projects/new')}>New Project</Button>
        </Group>

        <Grid>
          {projects.map((project: any) => (
            <Grid.Col key={project.id} span={{ base: 12, sm: 6, md: 4 }}>
              <Card
                shadow="sm"
                padding="lg"
                radius="md"
                withBorder
                style={{ cursor: 'pointer' }}
                onClick={() => navigate(`/projects/${project.id}`)}
              >
                <Text fw={500} size="lg" mb="xs">
                  {project.name}
                </Text>
                <Text size="sm" c="dimmed">
                  {project.containers?.length || 0} containers
                </Text>
              </Card>
            </Grid.Col>
          ))}
        </Grid>

        <Group justify="space-between" mt="xl">
          <Title order={2}>Containers</Title>
        </Group>

        <Grid>
          {containers.map((container: any) => (
            <Grid.Col key={container.id} span={{ base: 12, sm: 6, md: 4 }}>
              <Card
                shadow="sm"
                padding="lg"
                radius="md"
                withBorder
                style={{ cursor: 'pointer' }}
                onClick={() => navigate(`/containers/${container.id}`)}
              >
                <Text fw={500} size="lg" mb="xs">
                  {container.dockerImageName}
                </Text>
                <Text size="sm" c="dimmed" mb="xs">
                  {container.githubRepo}
                </Text>
                <Badge>{container.githubBranch}</Badge>
              </Card>
            </Grid.Col>
          ))}
        </Grid>
      </Stack>
    </Container>
  )
}

