package users

import "context"

type Repository interface {
	List(ctx context.Context) ([]User, error)
}

type MemoryRepository struct {
	users []User
}

func NewMemoryRepository() *MemoryRepository {
	return &MemoryRepository{
		users: []User{
			{ID: "1", Email: "ada@arbitrat.org", Name: "Ada"},
		},
	}
}

func (r *MemoryRepository) List(_ context.Context) ([]User, error) {
	out := make([]User, len(r.users))
	copy(out, r.users)
	return out, nil
}
