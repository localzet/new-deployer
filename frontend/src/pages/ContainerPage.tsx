import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useParams, useNavigate } from 'react-router-dom'
import {
  Container,
  Title,
  Button,
  Stack,
  Card,
  Text,
  Badge,
  Group,
  Select,
  Timeline,
  Loader,
} from '@mantine/core'
import { api } from '../api/client'
import { notifications } from '@mantine/notifications'

export default function ContainerPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const { data: container, isLoading } = useQuery({
    queryKey: ['container', id],
    queryFn: async () => {
      const res = await api.get(`/containers/${id}`)
      return res.data
    },
  })

  const { data: pipelines = [] } = useQuery({
    queryKey: ['pipelines', id],
    queryFn: async () => {
      const res = await api.get(`/pipelines/container/${id}`)
      return res.data
    },
    enabled: !!id,
  })

  const triggerMutation = useMutation({
    mutationFn: async () => {
      const res = await api.post(`/pipelines/container/${id}/trigger`)
      return res.data
    },
    onSuccess: () => {
      notifications.show({
        title: 'Success',
        message: 'Pipeline triggered',
        color: 'green',
      })
      queryClient.invalidateQueries({ queryKey: ['pipelines', id] })
    },
  })

  if (isLoading) {
    return (
      <Container size="xl">
        <Loader />
      </Container>
    )
  }

  if (!container) {
    return (
      <Container size="xl">
        <Text>Container not found</Text>
      </Container>
    )
  }

  const [selectedPipelineId, setSelectedPipelineId] = useState<string | null>(pipelines[0]?.id || null)
  const selectedPipeline = pipelines.find((p: any) => p.id === selectedPipelineId) || pipelines[0]

  return (
    <Container size="xl">
      <Group justify="space-between" mb="xl">
        <Button variant="light" onClick={() => navigate('/')}>
          Back
        </Button>
        <Button onClick={() => triggerMutation.mutate()} loading={triggerMutation.isPending}>
          Trigger Deploy
        </Button>
      </Group>

      <Stack gap="md">
        <Card shadow="sm" padding="lg" radius="md" withBorder>
          <Title order={2} mb="md">
            {container.dockerImageName}
          </Title>
          <Stack gap="sm">
            <Text>
              <strong>Repository:</strong> {container.githubRepo}
            </Text>
            <Text>
              <strong>Branch:</strong> {container.githubBranch}
            </Text>
            <Text>
              <strong>Webhook URL:</strong> {window.location.origin}/api/webhook/{container.uuid}
            </Text>
          </Stack>
        </Card>

        <Card shadow="sm" padding="lg" radius="md" withBorder>
          <Title order={3} mb="md">
            Recent Pipelines
          </Title>
          <Select
            data={pipelines.map((p: any) => ({
              value: p.id,
              label: `${new Date(p.createdAt).toLocaleString()} - ${p.status}`,
            }))}
            value={selectedPipelineId}
            onChange={(value) => setSelectedPipelineId(value)}
            placeholder="Select pipeline"
            mb="md"
          />

          {selectedPipeline && (
            <Timeline active={-1} bulletSize={24} lineWidth={2}>
              {selectedPipeline.steps?.map((step: any) => (
                <Timeline.Item
                  key={step.id}
                  title={step.name}
                  bullet={step.status === 'SUCCESS' ? '✓' : step.status === 'FAILED' ? '✗' : '○'}
                  color={
                    step.status === 'SUCCESS'
                      ? 'green'
                      : step.status === 'FAILED'
                      ? 'red'
                      : 'gray'
                  }
                >
                  <Text c="dimmed" size="sm">
                    {step.status}
                  </Text>
                  {step.output && (
                    <Text size="xs" c="dimmed" mt="xs">
                      {step.output.substring(0, 200)}
                    </Text>
                  )}
                </Timeline.Item>
              ))}
            </Timeline>
          )}
        </Card>
      </Stack>
    </Container>
  )
}

