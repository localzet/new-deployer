import { useQuery } from '@tanstack/react-query'
import { useParams, useNavigate } from 'react-router-dom'
import { Container, Title, Button, Stack, Card, Text, Group, Loader } from '@mantine/core'
import { api } from '../api/client'

export default function ProjectPage() {
  const { id } = useParams()
  const navigate = useNavigate()

  const { data: project, isLoading } = useQuery({
    queryKey: ['project', id],
    queryFn: async () => {
      const res = await api.get(`/projects/${id}`)
      return res.data
    },
  })

  if (isLoading) {
    return (
      <Container size="xl">
        <Loader />
      </Container>
    )
  }

  if (!project) {
    return (
      <Container size="xl">
        <Text>Project not found</Text>
      </Container>
    )
  }

  return (
    <Container size="xl">
      <Group justify="space-between" mb="xl">
        <Button variant="light" onClick={() => navigate('/')}>
          Back
        </Button>
      </Group>

      <Stack gap="md">
        <Card shadow="sm" padding="lg" radius="md" withBorder>
          <Group justify="space-between">
            <div>
              <Title order={2} mb="md">
                {project.name}
              </Title>
              <Text>Containers: {project.containers?.length || 0}</Text>
            </div>
            <Button onClick={() => navigate(`/containers/new/${project.id}`)}>
              Add Container
            </Button>
          </Group>
        </Card>

        {project.containers?.map((container: any) => (
          <Card
            key={container.id}
            shadow="sm"
            padding="lg"
            radius="md"
            withBorder
            style={{ cursor: 'pointer' }}
            onClick={() => navigate(`/containers/${container.id}`)}
          >
            <Text fw={500}>{container.dockerImageName}</Text>
            <Text size="sm" c="dimmed">
              {container.githubRepo}
            </Text>
          </Card>
        ))}
      </Stack>
    </Container>
  )
}

