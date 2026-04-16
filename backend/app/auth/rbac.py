from fastapi import Depends, HTTPException, status

from app.dependencies import get_current_user
from app.models.user import User, UserRole


class RoleChecker:
    def __init__(self, allowed_roles: list[UserRole]):
        self.allowed_roles = allowed_roles

    def __call__(self, user: User = Depends(get_current_user)) -> User:
        if user.role not in self.allowed_roles:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Insufficient permissions",
            )
        return user


require_educator = RoleChecker([UserRole.EDUCATOR])
require_client = RoleChecker([UserRole.CLIENT])
require_any = RoleChecker([UserRole.EDUCATOR, UserRole.CLIENT])
