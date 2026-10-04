import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Container, Paper, TextInput, Button, Title, Stack } from '@mantine/core'
import { api } from '../api/client'
import { notifications } from '@mantine/notifications'

export default function CreateProjectPage() {
  const [name, setName] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      const res = await api.post('/projects', { name })
      notifications.show({
        title: 'Success',
        message: 'Project created',
        color: 'green',
      })
      navigate(`/projects/${res.data.id}`)
    } catch (error: any) {
      notifications.show({
        title: 'Error',
        message: error.response?.data?.message || 'Failed to create project',
        color: 'red',
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <Container size={600} my={40}>
      <Title mb="xl">Create Project</Title>
      <Paper withBorder shadow="md" p={30} radius="md">
        <form onSubmit={handleSubmit}>
          <Stack>
            <TextInput
              label="Project Name"
              placeholder="My Project"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            <Button type="submit" fullWidth loading={loading}>
              Create
            </Button>
          </Stack>
        </form>
      </Paper>
    </Container>
  )
}

