import api from './api';

export interface Post {
  _id: string;
  userId: {
    _id: string;
    name: string;
    email: string;
    profileImage?: string;
  };
  title: string;
  description: string;
  location: string;
  date: string;
  time: string;
  status: 'open' | 'matched' | 'completed' | 'cancelled';
  createdAt: string;
  updatedAt: string;
}

export interface CreatePostData {
  title: string;
  description: string;
  location: string;
  date: string;
  time: string;
}

export interface PostsResponse {
  posts: Post[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

export const postService = {
  getPosts: async (params?: {
    status?: string;
    userId?: string;
    search?: string;
    page?: number;
    limit?: number;
  }): Promise<PostsResponse> => {
    const response = await api.get<PostsResponse>('/posts', { params });
    return response.data;
  },

  getPost: async (id: string): Promise<Post> => {
    const response = await api.get<Post>(`/posts/${id}`);
    return response.data;
  },

  createPost: async (data: CreatePostData): Promise<Post> => {
    const response = await api.post<Post>('/posts', data);
    return response.data;
  },

  updatePost: async (id: string, data: Partial<CreatePostData & { status?: string }>): Promise<Post> => {
    const response = await api.put<Post>(`/posts/${id}`, data);
    return response.data;
  },

  deletePost: async (id: string): Promise<void> => {
    await api.delete(`/posts/${id}`);
  },
};

