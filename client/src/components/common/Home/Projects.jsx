/*!
 * Copyright (c) 2024 PLANKA Software GmbH
 * Licensed under the Fair Use License: https://github.com/plankanban/planka/blob/master/LICENSE.md
 */

import React, { useCallback, useEffect, useRef } from 'react';
import PropTypes from 'prop-types';
import classNames from 'classnames';
import { useDispatch, useSelector } from 'react-redux';
import { useTranslation } from 'react-i18next';
import { Grid, Icon } from 'semantic-ui-react';
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import {
  SortableContext,
  arrayMove,
  rectSortingStrategy,
  sortableKeyboardCoordinates,
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

import selectors from '../../../selectors';
import entryActions from '../../../entry-actions';
import { isUserAdminOrProjectOwner } from '../../../utils/record-helpers';
import { mergeReorderedIds } from '../../../utils/custom-project-order';
import { ProjectOrders } from '../../../constants/Enums';
import ProjectCard from '../../projects/ProjectCard';
import PlusIcon from '../../../assets/images/plus-icon.svg?react';

import styles from './Projects.module.scss';

const SortableColumn = React.memo(({ id, children }) => {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id,
  });

  return (
    <div
      ref={setNodeRef}
      className={classNames('column', styles.column, isDragging && styles.columnDragging)}
      style={{
        transform: CSS.Translate.toString(transform),
        transition,
      }}
      {...attributes} // eslint-disable-line react/jsx-props-no-spreading
      {...listeners} // eslint-disable-line react/jsx-props-no-spreading
      // Links and images are natively draggable, which would fight dnd-kit.
      onDragStartCapture={(event) => event.preventDefault()}
    >
      {children}
    </div>
  );
});

SortableColumn.propTypes = {
  id: PropTypes.string.isRequired,
  children: PropTypes.node.isRequired,
};

const Projects = React.memo(({ ids, title, titleIcon, withTypeIndicator, onAdd }) => {
  const canAdd = useSelector((state) => {
    const user = selectors.selectCurrentUser(state);
    return isUserAdminOrProjectOwner(user);
  });

  // Dragging only makes sense when the default (custom) order is shown.
  const canReorder = useSelector(
    (state) => selectors.selectProjectsOrder(state) === ProjectOrders.BY_DEFAULT,
  );

  const allIds = useSelector(selectors.selectCustomOrderedProjectIdsForCurrentUser);

  const dispatch = useDispatch();
  const [t] = useTranslation();

  // A drag ends with a click on the card's link. dnd-kit stops that click from
  // propagating, but the browser would still follow the link natively, so
  // cancel its default action too: dropping a project must not open it.
  const isJustDraggedRef = useRef(false);

  useEffect(() => {
    const handleWindowClick = (event) => {
      if (isJustDraggedRef.current) {
        event.preventDefault();
      }
    };

    window.addEventListener('click', handleWindowClick, true);

    return () => {
      window.removeEventListener('click', handleWindowClick, true);
    };
  }, []);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  const handleDragStart = useCallback(() => {
    isJustDraggedRef.current = true;
  }, []);

  const handleDragEnd = useCallback(
    ({ active, over }) => {
      setTimeout(() => {
        isJustDraggedRef.current = false;
      });

      if (!over || active.id === over.id) {
        return;
      }

      const reorderedIds = arrayMove(ids, ids.indexOf(active.id), ids.indexOf(over.id));

      dispatch(
        entryActions.updateCurrentUser({
          customProjectOrder: mergeReorderedIds(allIds, reorderedIds),
        }),
      );
    },
    [ids, allIds, dispatch],
  );

  const handleDragCancel = useCallback(() => {
    setTimeout(() => {
      isJustDraggedRef.current = false;
    });
  }, []);

  const renderCard = (id) => (
    <ProjectCard
      withDescription
      withFavoriteButton
      id={id}
      withTypeIndicator={withTypeIndicator}
      className={styles.card}
    />
  );

  const addColumnNode = onAdd && canAdd && (
    <Grid.Column className={styles.column}>
      <button type="button" className={classNames(styles.card, styles.addButton)} onClick={onAdd}>
        <div className={styles.addButtonCover} />
        <div className={styles.addButtonTitleWrapper}>
          <div className={styles.addButtonTitle}>
            <PlusIcon className={styles.addButtonTitleIcon} />
            {t('action.createProject')}
          </div>
        </div>
      </button>
    </Grid.Column>
  );

  return (
    <div className={classNames(styles.wrapper, !title && styles.wrapperWithoutTitle)}>
      {title && (
        <div className={styles.title}>
          {titleIcon && <Icon name={titleIcon} className={styles.titleIcon} />}
          {t(title, {
            context: 'title',
          })}
        </div>
      )}
      {canReorder ? (
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
          onDragCancel={handleDragCancel}
        >
          <SortableContext items={ids} strategy={rectSortingStrategy}>
            <Grid>
              {ids.map((id) => (
                <SortableColumn key={id} id={id}>
                  {renderCard(id)}
                </SortableColumn>
              ))}
              {addColumnNode}
            </Grid>
          </SortableContext>
        </DndContext>
      ) : (
        <Grid>
          {ids.map((id) => (
            <Grid.Column key={id} className={styles.column}>
              {renderCard(id)}
            </Grid.Column>
          ))}
          {addColumnNode}
        </Grid>
      )}
    </div>
  );
});

Projects.propTypes = {
  ids: PropTypes.array.isRequired, // eslint-disable-line react/forbid-prop-types
  title: PropTypes.string,
  titleIcon: PropTypes.string,
  withTypeIndicator: PropTypes.bool, // TODO: use plural form?
  onAdd: PropTypes.func,
};

Projects.defaultProps = {
  title: undefined,
  titleIcon: undefined,
  withTypeIndicator: false,
  onAdd: undefined,
};

export default Projects;
